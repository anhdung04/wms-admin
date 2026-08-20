import type { ReactNode } from 'react';

import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { ReactQueryDevtools } from '@tanstack/react-query-devtools';

const queryClient = new QueryClient({
  defaultOptions: {
    // queries: {
    //   refetchOnWindowFocus: true, // ✅ Refetch data when window is focused
    //   refetchOnReconnect: true, // ✅ Refetch data when network connection is restored
    //   staleTime: 30 * 1000, // ✅ Data is considered fresh for 30 seconds
    //   gcTime: 5 * 60 * 1000, // ✅ Keep cache for 5 minutes
    //   retry: 1, // ✅ Number of retry attempts
    // },
    // mutations: {
    //   retry: 1, // ✅ Number of retry attempts
    // },
    queries: {
      refetchOnWindowFocus: true, // Whether to refetch data when window is focused
      refetchOnReconnect: false, // Whether to refetch data when network connection is restored
      retry: 0, // Number of retry attempts
    },
    mutations: {
      retry: 0, // Number of retry attempts
    },
  },
});

export interface TanstackQueryProps {
  children: ReactNode;
}

export function TanstackQuery({ children }: TanstackQueryProps) {
  return (
    <QueryClientProvider client={queryClient}>
      <ReactQueryDevtools initialIsOpen={false} />
      {children}
    </QueryClientProvider>
  );
}
