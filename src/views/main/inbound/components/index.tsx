import { forwardRef, useImperativeHandle, useState } from 'react';
import { CreateInboundModal } from './create-inbound-modal';
import { InboundDetailDrawer } from './inbound-detail-drawer';
import { UpdateInboundModal } from './update-inbound-modal';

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
  openUpdateModal: (id: string) => void;
}

export const InboundModals = forwardRef<InboundModalsRef, InboundModalsProps>(
  ({ onSuccess, permissions }, ref) => {
    const [createOpen, setCreateOpen] = useState(false);
    const [detailOpen, setDetailOpen] = useState(false);
    const [detailId, setDetailId] = useState<string | null>(null);
    const [updateOpen, setUpdateOpen] = useState(false);
    const [updateId, setUpdateId] = useState<string | null>(null);

    useImperativeHandle(ref, () => ({
      openCreateModal: () => setCreateOpen(true),
      openDetailDrawer: (id: string) => {
        setDetailId(id);
        setDetailOpen(true);
      },
      openUpdateModal: (id: string) => {
        setUpdateId(id);
        setUpdateOpen(true);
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
        {updateOpen && updateId && (
          <UpdateInboundModal
            open={updateOpen}
            inboundId={updateId}
            onClose={() => {
              setUpdateOpen(false);
              setUpdateId(null);
            }}
            onSuccess={() => {
              setUpdateOpen(false);
              setUpdateId(null);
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
