import { useCallback, useEffect, useState } from 'react';
import { levelApi } from '~/api/level';
import type { LevelType, ListLevelReq } from '~/api/level/types';
import { PAGE_INDEX, PAGE_SIZE } from '~/common/constants/page';

interface UseLevelOptions {
  initialPage?: Pick<ListLevelReq, 'pageIndex' | 'pageSize'>;
  initialFilter?: Partial<Pick<ListLevelReq, 'search' | 'status' | 'rackId'>>;
}

export const useLevel = (initOptions?: UseLevelOptions) => {
  const [data, setData] = useState<LevelType[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState<ListLevelReq>({
    pageIndex: initOptions?.initialPage?.pageIndex ?? PAGE_INDEX,
    pageSize: initOptions?.initialPage?.pageSize ?? PAGE_SIZE,
    ...(initOptions?.initialFilter ?? {}),
  });

  const loadData = useCallback(async () => {
    setIsLoading(true);
    try {
      const result = await levelApi.list(page);
      setData(Array.isArray(result.data) ? result.data : []);
      setTotal(result.total ?? 0);
    } finally {
      setIsLoading(false);
    }
  }, [page]);

  const active = useCallback(
    async (id?: string) => {
      if (!id) return;
      setIsLoading(true);
      try {
        await levelApi.active(id);
        await loadData();
      } finally {
        setIsLoading(false);
      }
    },
    [loadData],
  );

  const inactive = useCallback(
    async (id?: string) => {
      if (!id) return;
      setIsLoading(true);
      try {
        await levelApi.inactive(id);
        await loadData();
      } finally {
        setIsLoading(false);
      }
    },
    [loadData],
  );

  useEffect(() => {
    void loadData();
  }, [loadData]);

  return {
    data,
    isLoading,
    total,
    page,
    setPage,
    loadData,
    active,
    inactive,
  };
};
