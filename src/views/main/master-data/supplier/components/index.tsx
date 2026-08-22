import { forwardRef, useImperativeHandle, useState } from 'react';
import type { SupplierType } from '~/api/supplier/types';
import { CreateSupplierModal } from './create-supplier-modal';
import { UpdateSupplierModal } from './update-supplier-modal';

interface SupplierModalsProps {
  onSuccess: () => void;
}

export interface SupplierModalsRef {
  openCreateModal: () => void;
  openUpdateModal: (item: SupplierType) => void;
}

export const SupplierModals = forwardRef<SupplierModalsRef, SupplierModalsProps>(({ onSuccess }, ref) => {
  const [createOpen, setCreateOpen] = useState(false);
  const [updateOpen, setUpdateOpen] = useState(false);
  const [selected, setSelected] = useState<SupplierType | null>(null);

  useImperativeHandle(ref, () => ({
    openCreateModal: () => setCreateOpen(true),
    openUpdateModal: (item: SupplierType) => {
      setSelected(item);
      setUpdateOpen(true);
    },
  }));

  return (
    <>
      {createOpen && (
        <CreateSupplierModal
          open={createOpen}
          onClose={() => setCreateOpen(false)}
          onSuccess={() => {
            setCreateOpen(false);
            onSuccess();
          }}
        />
      )}
      {updateOpen && selected && (
        <UpdateSupplierModal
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

SupplierModals.displayName = 'SupplierModals';
