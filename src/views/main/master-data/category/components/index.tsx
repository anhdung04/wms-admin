import { forwardRef, useImperativeHandle, useState } from 'react';
import type { CategoryType } from '~/api/category/types';
import { CreateCategoryModal } from './create-category-modal';
import { UpdateCategoryModal } from './update-category-modal';

interface CategoryModalsProps {
  onSuccess: () => void;
}

export interface CategoryModalsRef {
  openCreateModal: () => void;
  openUpdateModal: (item: CategoryType) => void;
}

export const CategoryModals = forwardRef<CategoryModalsRef, CategoryModalsProps>(({ onSuccess }, ref) => {
  const [createOpen, setCreateOpen] = useState(false);
  const [updateOpen, setUpdateOpen] = useState(false);
  const [selected, setSelected] = useState<CategoryType | null>(null);

  useImperativeHandle(ref, () => ({
    openCreateModal: () => setCreateOpen(true),
    openUpdateModal: (item: CategoryType) => {
      setSelected(item);
      setUpdateOpen(true);
    },
  }));

  return (
    <>
      {createOpen && (
        <CreateCategoryModal
          open={createOpen}
          onClose={() => setCreateOpen(false)}
          onSuccess={() => {
            setCreateOpen(false);
            onSuccess();
          }}
        />
      )}
      {updateOpen && selected && (
        <UpdateCategoryModal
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

CategoryModals.displayName = 'CategoryModals';
