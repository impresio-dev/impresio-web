import { useGetMe, getGetMeQueryKey } from '@workspace/api-client-react';

/** Wraps GET /me: treats any error (401 when logged out) as "not authed" instead of a hard failure. */
export function useMe() {
  const query = useGetMe({
    query: {
      queryKey: getGetMeQueryKey(),
      retry: false,
      staleTime: 30_000,
    },
  });

  return {
    user: query.data ?? null,
    isLoading: query.isLoading,
    isAuthed: !query.isError && !!query.data,
    isAdmin: query.data?.role === 'admin',
    refetch: query.refetch,
  };
}
