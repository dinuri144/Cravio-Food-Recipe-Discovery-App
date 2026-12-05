import type {
  FetchBaseQueryError,
  FetchBaseQueryMeta,
  QueryReturnValue,
} from '@reduxjs/toolkit/query';

type QueryExecutor = (
  request: string,
) => QueryReturnValue<unknown, FetchBaseQueryError, FetchBaseQueryMeta> | PromiseLike<
  QueryReturnValue<unknown, FetchBaseQueryError, FetchBaseQueryMeta>
>;

export async function fetchOnlineOrCached<T>(
  request: string,
  isOffline: boolean,
  baseQuery: QueryExecutor,
  readCache: () => Promise<T | null>,
  cacheFreshData: (data: T) => Promise<void>,
  offlineFallback: T,
): Promise<QueryReturnValue<T, FetchBaseQueryError, FetchBaseQueryMeta>> {
  if (isOffline) {
    return { data: (await readCache()) ?? offlineFallback };
  }

  const result = await baseQuery(request);
  if ('data' in result) {
    const data = result.data as T;
    await cacheFreshData(data);
    return { data };
  }

  const cached = await readCache();
  return cached !== null ? { data: cached } : { error: result.error };
}
