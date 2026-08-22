import { useCallback, useEffect, useState } from 'react';
import { inventoryApi } from '~/api/inventory';
import type {
  AdjustInventoryReq,
  HoldInventoryReq,
  InventoryType,
  ListInventoryReq,
  MoveInventoryReq,
  ReleaseInventoryReq,
} from '~/api/inventory/types';
import { PAGE_INDEX, PAGE_SIZE } from '~/common/constants/page';

export const useInventory = () => {
  const [data, setData] = useState<InventoryType[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState<ListInventoryReq>({
    pageIndex: PAGE_INDEX,
    pageSize: PAGE_SIZE,
  });

  const loadData = useCallback(async () => {
    setIsLoading(true);
    try {
      const result = await inventoryApi.list(page);
      setData(Array.isArray(result.data) ? result.data : []);
      setTotal(result.total ?? 0);
    } finally {
      setIsLoading(false);
    }
  }, [page]);

  const adjust = useCallback(
    async (body: AdjustInventoryReq) => {
      setIsLoading(true);
      try {
        await inventoryApi.adjust(body);
        await loadData();
      } finally {
        setIsLoading(false);
      }
    },
    [loadData],
  );

  const move = useCallback(
    async (body: MoveInventoryReq) => {
      setIsLoading(true);
      try {
        await inventoryApi.move(body);
        await loadData();
      } finally {
        setIsLoading(false);
      }
    },
    [loadData],
  );

  const hold = useCallback(
    async (body: HoldInventoryReq) => {
      setIsLoading(true);
      try {
        await inventoryApi.hold(body);
        await loadData();
      } finally {
        setIsLoading(false);
      }
    },
    [loadData],
  );

  const release = useCallback(
    async (body: ReleaseInventoryReq) => {
      setIsLoading(true);
      try {
        await inventoryApi.release(body);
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

  return { data, isLoading, total, page, setPage, loadData, adjust, move, hold, release };
};
