'use client';

import { useState, useEffect } from 'react';
import {
  Query,
  onSnapshot,
  DocumentData,
  FirestoreError,
  QuerySnapshot,
  CollectionReference,
} from 'firebase/firestore';
import { errorEmitter } from '@/firebase/error-emitter';
import { FirestorePermissionError } from '@/firebase/errors';

/** Utility type to add an 'id' field to a given type T. */
export type WithId<T> = T & { id: string };

/**
 * Interface for the return value of the useCollection hook.
 * @template T Type of the document data.
 */
export interface UseCollectionResult<T> {
  data: WithId<T>[] | null;
  isLoading: boolean;
  error: FirestoreError | Error | null;
}

/* Internal implementation of Query:
  https://github.com/firebase/firebase-js-sdk/blob/c5f08a9bc5da0d2b0207802c972d53724ccef055/packages/firestore/src/lite-api/reference.ts#L143
*/
export interface InternalQuery extends Query<DocumentData> {
  _query: {
    path: {
      canonicalString(): string;
      toString(): string;
    };
  };
}

/**
 * React hook to subscribe to a Firestore collection or query in real-time.
 * Handles nullable references/queries.
 *
 * IMPORTANT:
 * - The target MUST be memoized.
 * - The target MUST NOT be constructed until all required params (uid, ids) exist.
 */
export function useCollection<T = any>(
  memoizedTargetRefOrQuery:
    | ((CollectionReference<DocumentData> | Query<DocumentData>) & { __memo?: boolean })
    | null
    | undefined,
): UseCollectionResult<T> {
  type ResultItemType = WithId<T>;
  type StateDataType = ResultItemType[] | null;

  const [data, setData] = useState<StateDataType>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<FirestoreError | Error | null>(null);

  useEffect(() => {
    // ---- NULL / UNDEFINED GUARD ----
    if (!memoizedTargetRefOrQuery) {
      setData(null);
      setIsLoading(false);
      setError(null);
      return;
    }

    // ---- PATH EXTRACTION ----
    const path: string =
      'path' in memoizedTargetRefOrQuery
        ? memoizedTargetRefOrQuery.path
        : (memoizedTargetRefOrQuery as InternalQuery)._query.path.canonicalString();

    // ---- HARD SAFETY GUARD ----
    // Prevent root or invalid queries from ever reaching Firestore
    if (
      !path ||
      path === '/' ||
      path === '' ||
      path.endsWith('/documents') ||
      path.endsWith('/documents/')
    ) {
      const invalidPathError = new Error(
        `Invalid Firestore query path "${path}". ` +
          `This usually means the query was constructed before required data (e.g. uid) was available.`
      );

      setData(null);
      setIsLoading(false);
      setError(invalidPathError);
      return;
    }

    setIsLoading(true);
    setError(null);

    // ---- SNAPSHOT SUBSCRIPTION ----
    const unsubscribe = onSnapshot(
      memoizedTargetRefOrQuery,
      (snapshot: QuerySnapshot<DocumentData>) => {
        const results: ResultItemType[] = [];

        for (const doc of snapshot.docs) {
          results.push({ ...(doc.data() as T), id: doc.id });
        }

        setData(results);
        setIsLoading(false);
        setError(null);
      },
      (firestoreError: FirestoreError) => {
        const contextualError = new FirestorePermissionError({
          operation: 'list',
          path,
        });

        setError(contextualError);
        setData(null);
        setIsLoading(false);

        errorEmitter.emit('permission-error', contextualError);
      }
    );

    return () => unsubscribe();
  }, [memoizedTargetRefOrQuery]);

  // ---- MEMOIZATION ENFORCEMENT ----
  if (memoizedTargetRefOrQuery && !memoizedTargetRefOrQuery.__memo) {
    throw new Error(
      'useCollection: Firestore reference was not memoized. ' +
        'Wrap the query in useMemoFirebase / useMemo before passing it in.'
    );
  }

  return { data, isLoading, error };
}
