import { forwardRef, useImperativeHandle, useState } from 'react';
import type { WarehouseType } from '~/api/warehouse/types';
import { CreateWarehouseModal } from './create-warehouse-modal';
import { UpdateWarehouseModal } from './update-warehouse-modal';

interface WarehouseModalsProps {
  onSuccess: () => void;
}

export interface WarehouseModalsRef {
  openCreateModal: () => void;
  openUpdateModal: (item: WarehouseType) => void;
}

export const WarehouseModals = forwardRef<WarehouseModalsRef, WarehouseModalsProps>(({ onSuccess }, ref) => {
  const [createOpen, setCreateOpen] = useState(false);
  const [updateOpen, setUpdateOpen] = useState(false);
  const [selected, setSelected] = useState<WarehouseType | null>(null);

  useImperativeHandle(ref, () => ({
    openCreateModal: () => setCreateOpen(true),
    openUpdateModal: (item: WarehouseType) => {
      setSelected(item);
      setUpdateOpen(true);
    },
  }));

  return (
    <>
      {createOpen && (
        <CreateWarehouseModal
          open={createOpen}
          onClose={() => setCreateOpen(false)}
          onSuccess={() => {
            setCreateOpen(false);
            onSuccess();
          }}
        />
      )}
      {updateOpen && selected && (
        <UpdateWarehouseModal
          open={updateOpen}
          item={selected}
          onClose={() => {
            setUpdateOpen(false);
            setSelected(null);
          }}
          onSuccess={() => {
            setUpdateOpen(false);
            setSelected(null);
            onSuccess();
          }}
        />
      )}
    </>
  );
});

WarehouseModals.displayName = 'WarehouseModals';
