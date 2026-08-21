import { forwardRef, useImperativeHandle, useState } from 'react';
import type { ZoneType } from '~/api/zone/types';
import { CreateZoneModal } from './create-zone-modal';
import { UpdateZoneModal } from './update-zone-modal';

interface ZoneModalsProps {
  onSuccess: () => void;
  defaultWarehouseId?: string;
}

export interface ZoneModalsRef {
  openCreateModal: () => void;
  openUpdateModal: (item: ZoneType) => void;
}

export const ZoneModals = forwardRef<ZoneModalsRef, ZoneModalsProps>(
  ({ onSuccess, defaultWarehouseId }, ref) => {
    const [createOpen, setCreateOpen] = useState(false);
    const [updateOpen, setUpdateOpen] = useState(false);
    const [selected, setSelected] = useState<ZoneType | null>(null);

    useImperativeHandle(ref, () => ({
      openCreateModal: () => setCreateOpen(true),
      openUpdateModal: (item: ZoneType) => {
        setSelected(item);
        setUpdateOpen(true);
      },
    }));

    return (
      <>
        {createOpen && (
          <CreateZoneModal
            open={createOpen}
            defaultWarehouseId={defaultWarehouseId}
            onClose={() => setCreateOpen(false)}
            onSuccess={() => {
              setCreateOpen(false);
              onSuccess();
            }}
          />
        )}
        {updateOpen && selected && (
          <UpdateZoneModal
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

ZoneModals.displayName = 'ZoneModals';
