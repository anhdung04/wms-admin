import { useCallback, useEffect, useState } from 'react';
import { categoryApi } from '~/api/category';
import type { CategoryType, ListCategoryReq } from '~/api/category/types';
import { PAGE_INDEX, PAGE_SIZE } from '~/common/constants/page';

export const useCategory = () => {
  const [data, setData] = useState<CategoryType[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState<ListCategoryReq>({
    pageIndex: PAGE_INDEX,
    pageSize: PAGE_SIZE,
  });

  const loadData = useCallback(async () => {
    setIsLoading(true);
    try {
      const result = await categoryApi.list(page);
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
        await categoryApi.active(id);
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
        await categoryApi.inactive(id);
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
