import { confirmDialog } from 'primereact/confirmdialog';

export const confirmDelete = (entityName: string, onAccept: () => void) => {
  confirmDialog({
    message: `Are you sure you want to delete this ${entityName}?`,
    header: `Delete ${entityName}`,
    icon: 'pi pi-exclamation-triangle',
    acceptClassName: 'p-button-danger',
    accept: onAccept,
    reject: () => {},
  });
};

export const confirmActive = (entityName: string, onAccept: () => void) => {
  confirmDialog({
    message: `Are you sure you want to active this ${entityName}?`,
    header: `Active ${entityName}`,
    icon: 'pi pi-exclamation-triangle',
    acceptClassName: 'p-button-success',
    accept: onAccept,
    reject: () => {},
  });
};
