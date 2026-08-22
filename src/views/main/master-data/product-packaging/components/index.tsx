import { forwardRef, useImperativeHandle, useState } from 'react';
import type { ProductPackagingType } from '~/api/product-packaging/types';
import { CreateProductPackagingModal } from './create-product-packaging-modal';
import { UpdateProductPackagingModal } from './update-product-packaging-modal';

interface ProductPackagingModalsProps {
  onSuccess: () => void;
}

export interface ProductPackagingModalsRef {
  openCreateModal: () => void;
  openUpdateModal: (item: ProductPackagingType) => void;
}

export const ProductPackagingModals = forwardRef<ProductPackagingModalsRef, ProductPackagingModalsProps>(
  ({ onSuccess }, ref) => {
    const [createOpen, setCreateOpen] = useState(false);
    const [updateOpen, setUpdateOpen] = useState(false);
    const [selected, setSelected] = useState<ProductPackagingType | null>(null);

    useImperativeHandle(ref, () => ({
      openCreateModal: () => setCreateOpen(true),
      openUpdateModal: (item: ProductPackagingType) => {
        setSelected(item);
        setUpdateOpen(true);
      },
    }));

    return (
      <>
        {createOpen && (
          <CreateProductPackagingModal
            open={createOpen}
            onClose={() => setCreateOpen(false)}
            onSuccess={() => {
              setCreateOpen(false);
              onSuccess();
            }}
          />
        )}
        {updateOpen && selected && (
          <UpdateProductPackagingModal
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

ProductPackagingModals.displayName = 'ProductPackagingModals';
