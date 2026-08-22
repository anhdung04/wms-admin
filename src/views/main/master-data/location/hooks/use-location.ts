import { useCallback, useEffect, useState } from 'react';
import { locationApi } from '~/api/location';
import type { ListLocationReq, LocationType } from '~/api/location/types';
import { PAGE_INDEX, PAGE_SIZE } from '~/common/constants/page';

interface UseLocationOptions {
  initialPage?: Pick<ListLocationReq, 'pageIndex' | 'pageSize'>;
  initialFilter?: Partial<
    Pick<ListLocationReq, 'search' | 'status' | 'levelId' | 'warehouseId' | 'locationType'>
  >;
}

export const useLocation = (initOptions?: UseLocationOptions) => {
  const [data, setData] = useState<LocationType[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState<ListLocationReq>({
    pageIndex: initOptions?.initialPage?.pageIndex ?? PAGE_INDEX,
    pageSize: initOptions?.initialPage?.pageSize ?? PAGE_SIZE,
    ...(initOptions?.initialFilter ?? {}),
  });

  const loadData = useCallback(async () => {
    setIsLoading(true);
    try {
      const result = await locationApi.list(page);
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
        await locationApi.active(id);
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
        await locationApi.inactive(id);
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
