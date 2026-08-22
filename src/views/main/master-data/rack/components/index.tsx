import { forwardRef, useImperativeHandle, useState } from 'react';
import type { RackType } from '~/api/rack/types';
import { CreateRackModal } from './create-rack-modal';
import { UpdateRackModal } from './update-rack-modal';

interface RackModalsProps {
  onSuccess: () => void;
  defaultAisleId?: string;
}

export interface RackModalsRef {
  openCreateModal: () => void;
  openUpdateModal: (item: RackType) => void;
}

export const RackModals = forwardRef<RackModalsRef, RackModalsProps>(
  ({ onSuccess, defaultAisleId }, ref) => {
    const [createOpen, setCreateOpen] = useState(false);
    const [updateOpen, setUpdateOpen] = useState(false);
    const [selected, setSelected] = useState<RackType | null>(null);

    useImperativeHandle(ref, () => ({
      openCreateModal: () => setCreateOpen(true),
      openUpdateModal: (item: RackType) => {
        setSelected(item);
        setUpdateOpen(true);
      },
    }));

    return (
      <>
        {createOpen && (
          <CreateRackModal
            open={createOpen}
            defaultAisleId={defaultAisleId}
            onClose={() => setCreateOpen(false)}
            onSuccess={() => {
              setCreateOpen(false);
              onSuccess();
            }}
          />
        )}
        {updateOpen && selected && (
          <UpdateRackModal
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

RackModals.displayName = 'RackModals';
