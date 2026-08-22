import { forwardRef, useImperativeHandle, useState } from 'react';
import type { ProductType } from '~/api/product/types';
import { CreateProductModal } from './create-product-modal';
import { UpdateProductModal } from './update-product-modal';

interface ProductModalsProps {
  onSuccess: () => void;
}

export interface ProductModalsRef {
  openCreateModal: () => void;
  openUpdateModal: (item: ProductType) => void;
}

export const ProductModals = forwardRef<ProductModalsRef, ProductModalsProps>(({ onSuccess }, ref) => {
  const [createOpen, setCreateOpen] = useState(false);
  const [updateOpen, setUpdateOpen] = useState(false);
  const [selected, setSelected] = useState<ProductType | null>(null);

  useImperativeHandle(ref, () => ({
    openCreateModal: () => setCreateOpen(true),
    openUpdateModal: (item: ProductType) => {
      setSelected(item);
      setUpdateOpen(true);
    },
  }));

  return (
    <>
      {createOpen && (
        <CreateProductModal
          open={createOpen}
          onClose={() => setCreateOpen(false)}
          onSuccess={() => {
            setCreateOpen(false);
            onSuccess();
          }}
        />
      )}
      {updateOpen && selected && (
        <UpdateProductModal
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

ProductModals.displayName = 'ProductModals';
