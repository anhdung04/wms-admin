import { forwardRef, useImperativeHandle, useState } from 'react';
import type { AisleType } from '~/api/aisle/types';
import { CreateAisleModal } from './create-aisle-modal';
import { UpdateAisleModal } from './update-aisle-modal';

interface AisleModalsProps {
  onSuccess: () => void;
  defaultZoneId?: string;
}

export interface AisleModalsRef {
  openCreateModal: () => void;
  openUpdateModal: (item: AisleType) => void;
}

export const AisleModals = forwardRef<AisleModalsRef, AisleModalsProps>(
  ({ onSuccess, defaultZoneId }, ref) => {
    const [createOpen, setCreateOpen] = useState(false);
    const [updateOpen, setUpdateOpen] = useState(false);
    const [selected, setSelected] = useState<AisleType | null>(null);

    useImperativeHandle(ref, () => ({
      openCreateModal: () => setCreateOpen(true),
      openUpdateModal: (item: AisleType) => {
        setSelected(item);
        setUpdateOpen(true);
      },
    }));

    return (
      <>
        {createOpen && (
          <CreateAisleModal
            open={createOpen}
            defaultZoneId={defaultZoneId}
            onClose={() => setCreateOpen(false)}
            onSuccess={() => {
              setCreateOpen(false);
              onSuccess();
            }}
          />
        )}
        {updateOpen && selected && (
          <UpdateAisleModal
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
  },
);

AisleModals.displayName = 'AisleModals';
