import { useCallback, useEffect, useState } from 'react';
import { zoneApi } from '~/api/zone';
import type { ListZoneReq, ZoneType } from '~/api/zone/types';
import { PAGE_INDEX, PAGE_SIZE } from '~/common/constants/page';

interface UseZoneOptions {
  initialPage?: Pick<ListZoneReq, 'pageIndex' | 'pageSize'>;
  initialFilter?: Partial<Pick<ListZoneReq, 'search' | 'status' | 'warehouseId'>>;
}

export const useZone = (initOptions?: UseZoneOptions) => {
  const [data, setData] = useState<ZoneType[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState<ListZoneReq>({
    pageIndex: initOptions?.initialPage?.pageIndex ?? PAGE_INDEX,
    pageSize: initOptions?.initialPage?.pageSize ?? PAGE_SIZE,
    ...(initOptions?.initialFilter ?? {}),
  });

  const loadData = useCallback(async () => {
    setIsLoading(true);
    try {
      const result = await zoneApi.list(page);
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
        await zoneApi.active(id);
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
        await zoneApi.inactive(id);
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
