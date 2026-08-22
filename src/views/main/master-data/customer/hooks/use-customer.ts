import { useCallback, useEffect, useState } from 'react';
import { customerApi } from '~/api/customer';
import type { ListCustomerReq, CustomerType } from '~/api/customer/types';
import { PAGE_INDEX, PAGE_SIZE } from '~/common/constants/page';

export const useCustomer = () => {
  const [data, setData] = useState<CustomerType[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState<ListCustomerReq>({
    pageIndex: PAGE_INDEX,
    pageSize: PAGE_SIZE,
  });

  const loadData = useCallback(async () => {
    setIsLoading(true);
    try {
      const result = await customerApi.list(page);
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
        await customerApi.active(id);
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
        await customerApi.inactive(id);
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
