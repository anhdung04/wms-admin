import { useCallback, useEffect, useState } from 'react';
import { outboundApi } from '~/api/outbound';
import type { ListOutboundReq, OutboundType } from '~/api/outbound/types';
import { PAGE_INDEX, PAGE_SIZE } from '~/common/constants/page';

export const useOutbound = () => {
  const [data, setData] = useState<OutboundType[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState<ListOutboundReq>({
    pageIndex: PAGE_INDEX,
    pageSize: PAGE_SIZE,
  });

  const loadData = useCallback(async () => {
    setIsLoading(true);
    try {
      const result = await outboundApi.list(page);
      setData(Array.isArray(result.data) ? result.data : []);
      setTotal(result.total ?? 0);
    } catch {
      setData([]);
      setTotal(0);
    } finally {
      setIsLoading(false);
    }
  }, [page]);

  useEffect(() => {
    void loadData();
  }, [loadData]);

  return { data, isLoading, total, page, setPage, loadData };
};
