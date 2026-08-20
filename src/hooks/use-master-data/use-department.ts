import { useState, useCallback } from 'react';

export const useDepartment = (allStatus?: boolean, initialDepartment?: any) => {
  const [data, _setData] = useState<any[]>(initialDepartment ? [initialDepartment] : []);
  const [isLoading, _setIsLoading] = useState(false);
  const [hasMore, _setHasMore] = useState(false);

  const loadMore = useCallback(() => {
    // mock implementation
  }, []);

  const searchData = useCallback((_search: string) => {
    // mock implementation
  }, []);

  return {
    data,
    isLoading,
    hasMore,
    loadMore,
    searchData,
  };
};
