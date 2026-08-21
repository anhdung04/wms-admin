import { useCallback, useEffect, useState } from 'react';
import { warehouseApi } from '~/api/warehouse';
import type { ListWarehouseReq, WarehouseType } from '~/api/warehouse/types';
import { PAGE_INDEX, PAGE_SIZE } from '~/common/constants/page';

interface UseWarehouseOptions {
  initialPage?: Pick<ListWarehouseReq, 'pageIndex' | 'pageSize'>;
  initialFilter?: Partial<Pick<ListWarehouseReq, 'search' | 'status'>>;
}

export const useWarehouse = (initOptions?: UseWarehouseOptions) => {
  const [data, setData] = useState<WarehouseType[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState<ListWarehouseReq>({
    pageIndex: initOptions?.initialPage?.pageIndex ?? PAGE_INDEX,
    pageSize: initOptions?.initialPage?.pageSize ?? PAGE_SIZE,
    ...(initOptions?.initialFilter ?? {}),
  });

  const loadData = useCallback(async () => {
    setIsLoading(true);
    try {
      const result = await warehouseApi.list(page);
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
        await warehouseApi.active(id);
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
        await warehouseApi.inactive(id);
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
