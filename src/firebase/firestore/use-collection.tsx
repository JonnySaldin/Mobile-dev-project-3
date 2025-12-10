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
import { errorEmitter } from '../error-emitter';
import { FirestorePermissionError } from '../errors';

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
    // Set initial state for new query
    setIsLoading(true);
    setData(null);
    setError(null);

    if (!memoizedRefOrQuery) {
      setIsLoading(false);
      return;
    }
    
    if (!memoizedRefOrQuery.__memo) {
      const memoError = new Error(
        'useCollection: Firestore reference was not memoized. ' +
        'Wrap the query in useMemoFirebase before passing it in.'
      );
      setError(memoError);
      setIsLoading(false);
      return;
    }

    const unsubscribe = onSnapshot(
      memoizedRefOrQuery,
      (snapshot: QuerySnapshot<DocumentData>) => {
        const results: WithId<T>[] = snapshot.docs.map((doc) => ({
          ...(doc.data() as T),
          id: doc.id,
        }));

        setData(results);
        setIsLoading(false);
        setError(null);
      },
      (firestoreError: FirestoreError) => {
        const path = (memoizedRefOrQuery as any)._query?.path?.canonicalString() || 'unknown path';
        const contextualError = new FirestorePermissionError({
          operation: 'list',
          path,
        });
        
        setError(contextualError);
        setIsLoading(false);
        setData(null);

        // trigger global error propagation
        errorEmitter.emit('permission-error', contextualError);
      }
    );

    return unsubscribe;
  }, [memoizedRefOrQuery]);

  return { data, isLoading, error };
}
