import { forwardRef, useImperativeHandle, useState } from 'react';
import type { UomType } from '~/api/uom/types';
import { CreateUomModal } from './create-uom-modal';
import { UpdateUomModal } from './update-uom-modal';

interface UomModalsProps {
  onSuccess: () => void;
}

export interface UomModalsRef {
  openCreateModal: () => void;
  openUpdateModal: (item: UomType) => void;
}

export const UomModals = forwardRef<UomModalsRef, UomModalsProps>(({ onSuccess }, ref) => {
  const [createOpen, setCreateOpen] = useState(false);
  const [updateOpen, setUpdateOpen] = useState(false);
  const [selected, setSelected] = useState<UomType | null>(null);

  useImperativeHandle(ref, () => ({
    openCreateModal: () => setCreateOpen(true),
    openUpdateModal: (item: UomType) => {
      setSelected(item);
      setUpdateOpen(true);
    },
  }));

  return (
    <>
      {createOpen && (
        <CreateUomModal
          open={createOpen}
          onClose={() => setCreateOpen(false)}
          onSuccess={() => {
            setCreateOpen(false);
            onSuccess();
          }}
        />
      )}
      {updateOpen && selected && (
        <UpdateUomModal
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

UomModals.displayName = 'UomModals';
