import { forwardRef, useImperativeHandle, useState } from 'react';
import type { CarrierType } from '~/api/carrier/types';
import { CreateCarrierModal } from './create-carrier-modal';
import { UpdateCarrierModal } from './update-carrier-modal';

interface CarrierModalsProps {
  onSuccess: () => void;
}

export interface CarrierModalsRef {
  openCreateModal: () => void;
  openUpdateModal: (item: CarrierType) => void;
}

export const CarrierModals = forwardRef<CarrierModalsRef, CarrierModalsProps>(({ onSuccess }, ref) => {
  const [createOpen, setCreateOpen] = useState(false);
  const [updateOpen, setUpdateOpen] = useState(false);
  const [selected, setSelected] = useState<CarrierType | null>(null);

  useImperativeHandle(ref, () => ({
    openCreateModal: () => setCreateOpen(true),
    openUpdateModal: (item: CarrierType) => {
      setSelected(item);
      setUpdateOpen(true);
    },
  }));

  return (
    <>
      {createOpen && (
        <CreateCarrierModal
          open={createOpen}
          onClose={() => setCreateOpen(false)}
          onSuccess={() => {
            setCreateOpen(false);
            onSuccess();
          }}
        />
      )}
      {updateOpen && selected && (
        <UpdateCarrierModal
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

CarrierModals.displayName = 'CarrierModals';
