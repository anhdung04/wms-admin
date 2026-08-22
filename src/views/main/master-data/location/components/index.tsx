import { forwardRef, useImperativeHandle, useState } from 'react';
import type { LocationType } from '~/api/location/types';
import { CreateLocationModal } from './create-location-modal';
import { UpdateLocationModal } from './update-location-modal';

interface LocationModalsProps {
  onSuccess: () => void;
  defaultLevelId?: string;
}

export interface LocationModalsRef {
  openCreateModal: () => void;
  openUpdateModal: (item: LocationType) => void;
}

export const LocationModals = forwardRef<LocationModalsRef, LocationModalsProps>(
  ({ onSuccess, defaultLevelId }, ref) => {
    const [createOpen, setCreateOpen] = useState(false);
    const [updateOpen, setUpdateOpen] = useState(false);
    const [selected, setSelected] = useState<LocationType | null>(null);

    useImperativeHandle(ref, () => ({
      openCreateModal: () => setCreateOpen(true),
      openUpdateModal: (item: LocationType) => {
        setSelected(item);
        setUpdateOpen(true);
      },
    }));

    return (
      <>
        {createOpen && (
          <CreateLocationModal
            open={createOpen}
            defaultLevelId={defaultLevelId}
            onClose={() => setCreateOpen(false)}
            onSuccess={() => {
              setCreateOpen(false);
              onSuccess();
            }}
          />
        )}
        {updateOpen && selected && (
          <UpdateLocationModal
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

LocationModals.displayName = 'LocationModals';
