import { forwardRef, useImperativeHandle, useState } from 'react';
import type { InventoryType } from '~/api/inventory/types';
import { AddStockModal } from './add-stock-modal';
import { AdjustInventoryModal } from './adjust-inventory-modal';
import { HoldInventoryModal } from './hold-inventory-modal';
import { MoveInventoryModal } from './move-inventory-modal';
import { ReleaseInventoryModal } from './release-inventory-modal';

interface InventoryModalsProps {
  onSuccess: () => void;
}

export interface InventoryModalsRef {
  openAddStockModal: () => void;
  openAdjustModal: (item: InventoryType) => void;
  openMoveModal: (item: InventoryType) => void;
  openHoldModal: (item: InventoryType) => void;
  openReleaseModal: (item: InventoryType) => void;
}

export const InventoryModals = forwardRef<InventoryModalsRef, InventoryModalsProps>(({ onSuccess }, ref) => {
  const [addOpen, setAddOpen] = useState(false);
  const [adjustOpen, setAdjustOpen] = useState(false);
  const [moveOpen, setMoveOpen] = useState(false);
  const [holdOpen, setHoldOpen] = useState(false);
  const [releaseOpen, setReleaseOpen] = useState(false);
  const [selected, setSelected] = useState<InventoryType | null>(null);

  useImperativeHandle(ref, () => ({
    openAddStockModal: () => setAddOpen(true),
    openAdjustModal: (item: InventoryType) => {
      setSelected(item);
      setAdjustOpen(true);
    },
    openMoveModal: (item: InventoryType) => {
      setSelected(item);
      setMoveOpen(true);
    },
    openHoldModal: (item: InventoryType) => {
      setSelected(item);
      setHoldOpen(true);
    },
    openReleaseModal: (item: InventoryType) => {
      setSelected(item);
      setReleaseOpen(true);
    },
  }));

  const clearSelected = () => setSelected(null);

  return (
    <>
      {addOpen && (
        <AddStockModal
          open={addOpen}
          onClose={() => setAddOpen(false)}
          onSuccess={() => {
            setAddOpen(false);
            onSuccess();
          }}
        />
      )}
      {adjustOpen && selected && (
        <AdjustInventoryModal
          open={adjustOpen}
          item={selected}
          onClose={() => {
            setAdjustOpen(false);
            clearSelected();
          }}
          onSuccess={() => {
            setAdjustOpen(false);
            clearSelected();
            onSuccess();
          }}
        />
      )}
      {moveOpen && selected && (
        <MoveInventoryModal
          open={moveOpen}
          item={selected}
          onClose={() => {
            setMoveOpen(false);
            clearSelected();
          }}
          onSuccess={() => {
            setMoveOpen(false);
            clearSelected();
            onSuccess();
          }}
        />
      )}
      {holdOpen && selected && (
        <HoldInventoryModal
          open={holdOpen}
          item={selected}
          onClose={() => {
            setHoldOpen(false);
            clearSelected();
          }}
          onSuccess={() => {
            setHoldOpen(false);
            clearSelected();
            onSuccess();
          }}
        />
      )}
      {releaseOpen && selected && (
        <ReleaseInventoryModal
          open={releaseOpen}
          item={selected}
          onClose={() => {
            setReleaseOpen(false);
            clearSelected();
          }}
          onSuccess={() => {
            setReleaseOpen(false);
            clearSelected();
            onSuccess();
          }}
        />
      )}
    </>
  );
});

InventoryModals.displayName = 'InventoryModals';

export { AddStockModal } from './add-stock-modal';
export { AdjustInventoryModal } from './adjust-inventory-modal';
export { CycleCountTab } from './cycle-count/cycle-count-tab';
export { HoldInventoryModal } from './hold-inventory-modal';
export { MoveInventoryModal } from './move-inventory-modal';
export { ReleaseInventoryModal } from './release-inventory-modal';
