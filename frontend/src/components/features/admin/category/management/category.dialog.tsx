import { useState, useEffect } from 'react';
import { Button } from 'primereact/button';
import { Dialog } from 'primereact/dialog';
import { InputText } from 'primereact/inputtext';
import { classNames } from 'primereact/utils';
import { useToast } from '../../../../../hooks/use-toast';
import { categoryService } from '../../../../../services/category/category.service';
import type { CategoryResponse } from '../../../../../services/category/dto/get-category.response';
import { useQueryClient } from '@tanstack/react-query';

interface Props {
  visible: boolean;
  setVisible: (visible: boolean) => void;
  isEdit: boolean;
  initialNameVi?: string;
  initialNameEn?: string;
  editItem?: CategoryResponse;
}

const CategoryDialog = ({
  visible,
  setVisible,
  isEdit,
  initialNameVi = '',
  initialNameEn = '',
  editItem,
}: Props) => {
  const [nameVi, setNameVi] = useState(initialNameVi);
  const [nameEn, setNameEn] = useState(initialNameEn);
  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);
  const queryClient = useQueryClient();

  const toast = useToast();

  useEffect(() => {
    setNameVi(initialNameVi);
    setNameEn(initialNameEn);
    setSubmitted(false);
  }, [visible, initialNameVi, initialNameEn]);

  const onHide = () => {
    setVisible(false);
  };

  const handleSubmit = async () => {
    setLoading(true);
    setSubmitted(true);

    if (!nameVi.trim() || !nameEn.trim()) {
      setLoading(false);
      return;
    }

    if (nameEn === nameVi) {
      toast.current?.show({
        severity: 'error',
        summary: 'Error',
        detail: 'Name English and Name Vietnamese cannot be the same',
        life: 3000,
      });
      setLoading(false);
      return;
    }

    const payload = { name_vi: nameVi.trim(), name_en: nameEn.trim() };

    const callApi = isEdit
      ? () => categoryService.updateCategory(editItem?.id ?? 0, payload)
      : () => categoryService.createCategory(payload);

    const res = await callApi();

    if (res.success) {
      toast.current?.show({
        severity: 'success',
        summary: 'Success',
        detail: isEdit ? 'Category updated successfully' : 'Category created successfully',
        life: 3000,
      });

      queryClient.invalidateQueries({ queryKey: ['category'] });
      onHide();
    } else {
      toast.current?.show({
        severity: 'error',
        summary: 'Error',
        detail: res.message,
        life: 3000,
      });
    }

    setLoading(false);
    setSubmitted(false);
  };

  const footerContent = (
    <div className="flex flex-wrap justify-end gap-2">
      <Button label="Cancel" icon="pi pi-times" onClick={onHide} className="p-button-text" />
      <Button
        label={isEdit ? 'Update' : 'Create'}
        icon="pi pi-check"
        onClick={handleSubmit}
        className={classNames({ 'p-button-success': !isEdit, 'p-button-warning': isEdit })}
        loading={loading}
      />
    </div>
  );

  return (
    <Dialog
      visible={visible}
      modal
      onHide={onHide}
      footer={footerContent}
      header={isEdit ? 'Edit Category' : 'Create New Category'}
      breakpoints={{ '960px': '75vw', '640px': '90vw' }}
      style={{ width: '40vw' }}
      className="max-w-full"
    >
      <div className="p-fluid flex flex-col items-center gap-3">
        <div className="field w-full">
          <label htmlFor="categoryNameVi" className="block text-sm font-medium text-gray-700 mb-2">
            Category Name Việt Nam<span className="text-red-500">*</span>
          </label>
          <InputText
            id="categoryNameVi"
            value={nameVi}
            onChange={e => setNameVi(e.target.value)}
            className={classNames('w-full', { 'p-invalid': submitted && !nameVi.trim() })}
            placeholder="Enter category name"
            autoFocus
          />
          {submitted && !nameVi.trim() && (
            <small className="p-error block mt-1">Category name is required.</small>
          )}
        </div>

        <div className="field w-full">
          <label htmlFor="categoryNameEn" className="block text-sm font-medium text-gray-700 mb-2">
            Category Name English<span className="text-red-500">*</span>
          </label>
          <InputText
            id="categoryNameEn"
            value={nameEn}
            onChange={e => setNameEn(e.target.value)}
            className={classNames('w-full', { 'p-invalid': submitted && !nameEn.trim() })}
            placeholder="Enter category name"
            autoFocus
          />
          {submitted && !nameEn.trim() && (
            <small className="p-error block mt-1">Category name is required.</small>
          )}
        </div>
      </div>
    </Dialog>
  );
};

export default CategoryDialog;
