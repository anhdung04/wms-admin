import { useCallback, useEffect, useState } from 'react';
import { rackApi } from '~/api/rack';
import type { ListRackReq, RackType } from '~/api/rack/types';
import { PAGE_INDEX, PAGE_SIZE } from '~/common/constants/page';

interface UseRackOptions {
  initialPage?: Pick<ListRackReq, 'pageIndex' | 'pageSize'>;
  initialFilter?: Partial<Pick<ListRackReq, 'search' | 'status' | 'aisleId'>>;
}

export const useRack = (initOptions?: UseRackOptions) => {
  const [data, setData] = useState<RackType[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState<ListRackReq>({
    pageIndex: initOptions?.initialPage?.pageIndex ?? PAGE_INDEX,
    pageSize: initOptions?.initialPage?.pageSize ?? PAGE_SIZE,
    ...(initOptions?.initialFilter ?? {}),
  });

  const loadData = useCallback(async () => {
    setIsLoading(true);
    try {
      const result = await rackApi.list(page);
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
        await rackApi.active(id);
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
        await rackApi.inactive(id);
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
