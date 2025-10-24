import { useState, useEffect } from 'react';
import { Button } from 'primereact/button';
import { Dialog } from 'primereact/dialog';
import { InputText } from 'primereact/inputtext';
import { classNames } from 'primereact/utils';
import { useToast } from '../../../../../hooks/use-toast';
import { manufacturerService } from '../../../../../services/manufacturer/manufacturer.service';
import { useQueryClient } from '@tanstack/react-query';
import type { ManufacturerResponse } from '../../../../../services/manufacturer/dto/get-manufacturer.response';

interface Props {
  visible: boolean;
  setVisible: (visible: boolean) => void;
  isEdit: boolean;
  initialName?: string;
  editItem?: ManufacturerResponse;
}

const ManufacturerDialog = ({ visible, setVisible, isEdit, initialName = '', editItem }: Props) => {
  const [name, setName] = useState(initialName);
  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);
  const queryClient = useQueryClient();

  const toast = useToast();

  useEffect(() => {
    setName(initialName);
    setSubmitted(false);
  }, [visible, initialName]);

  const onHide = () => {
    setVisible(false);
  };

  const handleSubmit = async () => {
    setSubmitted(true);
    setLoading(true);

    if (!name.trim()) {
      setLoading(false);
      return;
    }

    const payload = { name: name.trim() };
    const apiCall = isEdit
      ? () => manufacturerService.updateManufacturer(editItem?.id ?? 0, payload)
      : () => manufacturerService.createManufacturer(payload);

    const successMessage = isEdit
      ? 'Manufacturer updated successfully'
      : 'Manufacturer created successfully';

    const res = await apiCall();

    toast.current?.show({
      severity: res.success ? 'success' : 'error',
      summary: res.success ? 'Success' : 'Error',
      detail: res.success ? successMessage : res.message,
      life: 3000,
    });

    if (res.success) {
      queryClient.invalidateQueries({ queryKey: ['manufacturer'] });
      onHide();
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
      header={isEdit ? 'Edit Manufacturer' : 'Create New Manufacturer'}
      breakpoints={{ '960px': '75vw', '640px': '90vw' }}
      style={{ width: '40vw' }}
      className="max-w-full"
    >
      <div className="p-fluid">
        <div className="field">
          <label
            htmlFor="manufacturerName"
            className="block text-sm font-medium text-gray-700 mb-2"
          >
            Manufacturer Name <span className="text-red-500">*</span>
          </label>
          <InputText
            id="manufacturerName"
            value={name}
            onChange={e => setName(e.target.value)}
            className={classNames('w-full', { 'p-invalid': submitted && !name.trim() })}
            placeholder="Enter manufacturer name"
            autoFocus
          />
          {submitted && !name.trim() && (
            <small className="p-error block mt-1">Manufacturer name is required.</small>
          )}
        </div>
      </div>
    </Dialog>
  );
};

export default ManufacturerDialog;
