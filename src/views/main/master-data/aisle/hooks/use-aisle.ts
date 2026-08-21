import { useCallback, useEffect, useState } from 'react';
import { aisleApi } from '~/api/aisle';
import type { AisleType, ListAisleReq } from '~/api/aisle/types';
import { PAGE_INDEX, PAGE_SIZE } from '~/common/constants/page';

interface UseAisleOptions {
  initialPage?: Pick<ListAisleReq, 'pageIndex' | 'pageSize'>;
  initialFilter?: Partial<Pick<ListAisleReq, 'search' | 'status' | 'zoneId'>>;
}

export const useAisle = (initOptions?: UseAisleOptions) => {
  const [data, setData] = useState<AisleType[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState<ListAisleReq>({
    pageIndex: initOptions?.initialPage?.pageIndex ?? PAGE_INDEX,
    pageSize: initOptions?.initialPage?.pageSize ?? PAGE_SIZE,
    ...(initOptions?.initialFilter ?? {}),
  });

  const loadData = useCallback(async () => {
    setIsLoading(true);
    try {
      const result = await aisleApi.list(page);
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
        await aisleApi.active(id);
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
        await aisleApi.inactive(id);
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
