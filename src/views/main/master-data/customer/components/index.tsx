import { forwardRef, useImperativeHandle, useState } from 'react';
import type { CustomerType } from '~/api/customer/types';
import { CreateCustomerModal } from './create-customer-modal';
import { UpdateCustomerModal } from './update-customer-modal';

interface CustomerModalsProps {
  onSuccess: () => void;
}

export interface CustomerModalsRef {
  openCreateModal: () => void;
  openUpdateModal: (item: CustomerType) => void;
}

export const CustomerModals = forwardRef<CustomerModalsRef, CustomerModalsProps>(({ onSuccess }, ref) => {
  const [createOpen, setCreateOpen] = useState(false);
  const [updateOpen, setUpdateOpen] = useState(false);
  const [selected, setSelected] = useState<CustomerType | null>(null);

  useImperativeHandle(ref, () => ({
    openCreateModal: () => setCreateOpen(true),
    openUpdateModal: (item: CustomerType) => {
      setSelected(item);
      setUpdateOpen(true);
    },
  }));

  return (
    <>
      {createOpen && (
        <CreateCustomerModal
          open={createOpen}
          onClose={() => setCreateOpen(false)}
          onSuccess={() => {
            setCreateOpen(false);
            onSuccess();
          }}
        />
      )}
      {updateOpen && selected && (
        <UpdateCustomerModal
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

CustomerModals.displayName = 'CustomerModals';
