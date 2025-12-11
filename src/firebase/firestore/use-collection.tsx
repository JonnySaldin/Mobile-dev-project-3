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

/** Utility type to add document ID */
export type WithId<T> = T & { id: string };

export interface UseCollectionResult<T> {
  data: WithId<T>[] | null;
  isLoading: boolean;
  error: FirestoreError | Error | null;
}

export function useCollection<T = DocumentData>(
  memoizedRefOrQuery:
    | ((CollectionReference<DocumentData> | Query<DocumentData>) & {
        __memo?: boolean;
      })
    | null
    | undefined
): UseCollectionResult<T> {
  const [data, setData] = useState<WithId<T>[] | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<FirestoreError | Error | null>(null);

  useEffect(() => {
    if (!memoizedRefOrQuery) {
      setData(null);
      setIsLoading(false);
      setError(null);
      return;
    }

    if (!memoizedRefOrQuery.__memo) {
      throw new Error(
        'useCollection: Firestore reference was not memoized. ' +
          'Wrap the query in useMemoFirebase / useMemo before passing it in.'
      );
    }

    setIsLoading(true);
    setError(null);

    const unsubscribe = onSnapshot(
      memoizedRefOrQuery,
      (snapshot: QuerySnapshot<DocumentData>) => {
        const results: WithId<T>[] = snapshot.docs.map((doc) => ({
          ...(doc.data() as T),
          id: doc.id,
        }));

        setData(results);
        setIsLoading(false);
      },
      (firestoreError: FirestoreError) => {
        const path = (memoizedRefOrQuery as any)._query?.path?.canonicalString() || 'unknown path';
        const contextualError = new FirestorePermissionError({
          operation: 'list',
          path,
        });

        // Set the more specific error for local state
        setError(contextualError);
        setData(null);
        setIsLoading(false);

        // Emit the error for the global listener
        errorEmitter.emit('permission-error', contextualError);
      }
    );

    return unsubscribe;
  }, [memoizedRefOrQuery]);

  return { data, isLoading, error };
}
