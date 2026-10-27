import { forwardRef, useImperativeHandle, useState } from 'react';
import { CreateOutboundModal } from './create-outbound-modal';
import { OutboundDetailDrawer } from './outbound-detail-drawer';

interface OutboundModalsProps {
  onSuccess: () => void;
  permissions: {
    allocate: boolean;
    pick: boolean;
    pack: boolean;
    ship: boolean;
    cancel: boolean;
  };
}

export interface OutboundModalsRef {
  openCreateModal: () => void;
  openDetailDrawer: (id: string) => void;
}

export const OutboundModals = forwardRef<OutboundModalsRef, OutboundModalsProps>(
  ({ onSuccess, permissions }, ref) => {
    const [createOpen, setCreateOpen] = useState(false);
    const [detailOpen, setDetailOpen] = useState(false);
    const [detailId, setDetailId] = useState<string | null>(null);

    useImperativeHandle(ref, () => ({
      openCreateModal: () => setCreateOpen(true),
      openDetailDrawer: (id: string) => {
        setDetailId(id);
        setDetailOpen(true);
      },
    }));

    return (
      <>
        {createOpen && (
          <CreateOutboundModal
            open={createOpen}
            onClose={() => setCreateOpen(false)}
            onSuccess={() => {
              setCreateOpen(false);
              onSuccess();
            }}
          />
        )}
        <OutboundDetailDrawer
          open={detailOpen}
          outboundId={detailId}
          onClose={() => {
            setDetailOpen(false);
            setDetailId(null);
          }}
          onUpdated={onSuccess}
          permissions={permissions}
        />
      </>
    );
  },
);

OutboundModals.displayName = 'OutboundModals';
