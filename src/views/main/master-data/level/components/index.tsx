import { forwardRef, useImperativeHandle, useState } from 'react';
import type { LevelType } from '~/api/level/types';
import { CreateLevelModal } from './create-level-modal';
import { UpdateLevelModal } from './update-level-modal';

interface LevelModalsProps {
  onSuccess: () => void;
  defaultRackId?: string;
}

export interface LevelModalsRef {
  openCreateModal: () => void;
  openUpdateModal: (item: LevelType) => void;
}

export const LevelModals = forwardRef<LevelModalsRef, LevelModalsProps>(
  ({ onSuccess, defaultRackId }, ref) => {
    const [createOpen, setCreateOpen] = useState(false);
    const [updateOpen, setUpdateOpen] = useState(false);
    const [selected, setSelected] = useState<LevelType | null>(null);

    useImperativeHandle(ref, () => ({
      openCreateModal: () => setCreateOpen(true),
      openUpdateModal: (item: LevelType) => {
        setSelected(item);
        setUpdateOpen(true);
      },
    }));

    return (
      <>
        {createOpen && (
          <CreateLevelModal
            open={createOpen}
            defaultRackId={defaultRackId}
            onClose={() => setCreateOpen(false)}
            onSuccess={() => {
              setCreateOpen(false);
              onSuccess();
            }}
          />
        )}
        {updateOpen && selected && (
          <UpdateLevelModal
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

LevelModals.displayName = 'LevelModals';
