import { Button } from 'primereact/button';
import { InputNumber } from 'primereact/inputnumber';
import { InputText } from 'primereact/inputtext';
import { useState } from 'react';
import { useLayoutState } from '../../../../stores/admin/layout.store';
import { useTheaterState } from '../../../../stores/management/theater/theater.store';
import { useToast } from '../../../../hooks/use-toast';

const TheaterForm = () => {
  const { theater, setTheater, setGenerate, isGenerate, resetTheater } = useTheaterState();
  const { setCollapsed } = useLayoutState();
  const [isSubmit, setIsSubmit] = useState(false);
  const toastRef = useToast();

  const handleGenerate = (e: React.FormEvent<HTMLButtonElement>) => {
    e.preventDefault();

    if (theater.cols > 20 || theater.rows > 20) {
      setIsSubmit(false);
      toastRef.current?.show({
        severity: 'error',
        summary: 'Error',
        detail: 'Theater size is too large',
        life: 3000,
      });
      return;
    }

    setIsSubmit(true);

    const isValid = theater.name && theater.cols > 0 && theater.rows > 0;

    if (isValid) {
      setIsSubmit(false);
      setGenerate(true);
      setCollapsed(true);
    }
  };

  return (
    <form className="w-full flex flex-col items-center gap-6 max-w-3xl p-4 md:p-6 bg-white rounded-lg shadow-md">
      {/* name theater */}
      <div className="w-full flex flex-col gap-2">
        <label htmlFor="name">
          Name Theater <span className="text-red-500">*</span>
        </label>
        <InputText
          id="name"
          aria-describedby="name-help"
          placeholder="Enter theater's name"
          value={theater.name}
          onChange={e => setTheater({ ...theater, name: e.target.value })}
        />

        {isSubmit && theater.name === '' && <small className="p-error">Name is required.</small>}
      </div>

      {/* columns and rows */}
      <div className="w-full flex flex-col md:flex-row items-center gap-4 justify-between">
        <div className="w-full flex-1 flex flex-col gap-2">
          <label htmlFor="columns">
            Columns <span className="text-red-500">*</span>
          </label>
          <InputNumber
            id="columns"
            placeholder="Enter theater's total seats"
            suffix=" columns"
            mode="decimal"
            maxLength={11}
            value={theater.cols}
            onChange={e => setTheater({ ...theater, cols: e.value || 0 })}
          />

          {isSubmit && theater.cols === 0 && (
            <small className="p-error">Columns is required.</small>
          )}
          {isSubmit && theater.cols < 0 && (
            <small className="p-error">Columns must be greater than 0.</small>
          )}
        </div>

        <div className="w-full flex-1 flex flex-col gap-2">
          <label htmlFor="rows">
            Rows <span className="text-red-500">*</span>
          </label>
          <InputNumber
            id="rows"
            placeholder="Enter theater's total seats"
            suffix=" rows"
            mode="decimal"
            maxLength={9}
            value={theater.rows}
            onChange={e => setTheater({ ...theater, rows: e.value || 0 })}
          />

          {isSubmit && theater.rows === 0 && <small className="p-error">Rows is required.</small>}
          {isSubmit && theater.rows < 0 && (
            <small className="p-error">Rows must be greater than 0.</small>
          )}
        </div>
      </div>

      {/* btn generate theater */}
      {!isGenerate && (
        <div className="w-[50%] flex flex-col gap-2">
          <Button label="Generate Theater" type="submit" onClick={e => handleGenerate(e)} />
        </div>
      )}

      {/* btn reset theater */}
      {isGenerate && (
        <div className="w-[50%] flex flex-col gap-2">
          <Button label="Reset Theater" type="submit" onClick={resetTheater} severity="secondary" />
        </div>
      )}
    </form>
  );
};

export default TheaterForm;
