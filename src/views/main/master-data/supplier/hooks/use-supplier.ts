import { useCallback, useEffect, useState } from 'react';
import { supplierApi } from '~/api/supplier';
import type { ListSupplierReq, SupplierType } from '~/api/supplier/types';
import { PAGE_INDEX, PAGE_SIZE } from '~/common/constants/page';

export const useSupplier = () => {
  const [data, setData] = useState<SupplierType[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState<ListSupplierReq>({
    pageIndex: PAGE_INDEX,
    pageSize: PAGE_SIZE,
  });

  const loadData = useCallback(async () => {
    setIsLoading(true);
    try {
      const result = await supplierApi.list(page);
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
        await supplierApi.active(id);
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
        await supplierApi.inactive(id);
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

  return { data, isLoading, total, page, setPage, loadData, active, inactive };
};
