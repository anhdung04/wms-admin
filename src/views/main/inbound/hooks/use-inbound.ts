import { useCallback, useEffect, useState } from 'react';
import { inboundApi } from '~/api/inbound';
import type { InboundType, ListInboundReq } from '~/api/inbound/types';
import { PAGE_INDEX, PAGE_SIZE } from '~/common/constants/page';

export const useInbound = () => {
  const [data, setData] = useState<InboundType[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState<ListInboundReq>({
    pageIndex: PAGE_INDEX,
    pageSize: PAGE_SIZE,
  });

  const loadData = useCallback(async () => {
    setIsLoading(true);
    try {
      const result = await inboundApi.list(page);
      setData(Array.isArray(result.data) ? result.data : []);
      setTotal(result.total ?? 0);
    } finally {
      setIsLoading(false);
    }
  }, [page]);

  useEffect(() => {
    void loadData();
  }, [loadData]);

  return { data, isLoading, total, page, setPage, loadData };
};
