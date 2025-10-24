import React from 'react';
import { InputText, type InputTextProps } from 'primereact/inputtext';
import { IconField } from 'primereact/iconfield';
import { InputIcon } from 'primereact/inputicon';

interface InputWithIconProps extends Omit<InputTextProps, 'value' | 'onChange' | 'ref'> {
  id: string;
  label: string;
  iconClass: string;
  error?: string;
  value?: string | null;
  onChange?: (e: React.ChangeEvent<HTMLInputElement>) => void;
}

const InputWithIcon = React.forwardRef<HTMLInputElement, InputWithIconProps>(
  ({ id, label, iconClass, error, value, onChange, ...rest }, ref) => {
    return (
      <div className="space-y-2">
        <label htmlFor={id} className="block text-sm font-medium text-slate-300">
          {label}
        </label>
        <IconField iconPosition="left" className="relative">
          <InputIcon className={`${iconClass} text-slate-400 text-base pointer-events-none`} />
          <InputText
            id={id}
            ref={ref}
            value={value ?? ''}
            onChange={onChange}
            className={`
              custom-autofill
    w-full pl-10 p-3
    bg-transparent
    border ${error ? 'border-red-500' : 'border-slate-600'}
    text-white
    rounded-lg
    focus:border-transparent
    autofill:bg-slate-700
  `}
            {...rest}
          />
        </IconField>
        {error && <p className="text-sm text-red-500">{error}</p>}
      </div>
    );
  }
);

InputWithIcon.displayName = 'InputWithIcon';

export default InputWithIcon;
