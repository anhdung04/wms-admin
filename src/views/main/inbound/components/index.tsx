import { forwardRef, useImperativeHandle, useState } from 'react';
import { CreateInboundModal } from './create-inbound-modal';
import { InboundDetailDrawer } from './inbound-detail-drawer';

interface InboundModalsProps {
  onSuccess: () => void;
  permissions: {
    receive: boolean;
    qc: boolean;
    putaway: boolean;
    cancel: boolean;
  };
}

export interface InboundModalsRef {
  openCreateModal: () => void;
  openDetailDrawer: (id: string) => void;
}

export const InboundModals = forwardRef<InboundModalsRef, InboundModalsProps>(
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
          <CreateInboundModal
            open={createOpen}
            onClose={() => setCreateOpen(false)}
            onSuccess={() => {
              setCreateOpen(false);
              onSuccess();
            }}
          />
        )}
        <InboundDetailDrawer
          open={detailOpen}
          inboundId={detailId}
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

InboundModals.displayName = 'InboundModals';
