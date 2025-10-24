import React, { useState } from 'react';
import { InputText } from 'primereact/inputtext';
import { InputIcon } from 'primereact/inputicon';

interface PasswordInputProps {
  id: string;
  label: string;
  value?: string | number | readonly string[]; // Cho phép linh hoạt value từ RHF
  onChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  placeholder?: string;
  error?: string;
}

const PasswordInput: React.FC<PasswordInputProps> = ({
  id,
  label,
  value,
  onChange,
  placeholder = 'Nhập mật khẩu của bạn',
  error,
}) => {
  const [showPassword, setShowPassword] = useState(false);

  return (
    <div className="space-y-2">
      <label htmlFor={id} className="block text-sm font-medium text-slate-300">
        {label}
      </label>

      <div className="relative">
        <InputIcon className="pi pi-key text-slate-400 text-base absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
        <InputText
          id={id}
          value={value != null ? String(value) : ''}
          onChange={onChange}
          placeholder={placeholder}
          type={showPassword ? 'text' : 'password'}
          aria-label={label}
          className={`w-full pl-10 pr-10 p-3 bg-transparent border ${
            error ? 'border-red-500' : 'border-slate-600'
          } text-white rounded-lg
            focus:border-transparent`}
        />
        <i
          className={`pi ${
            showPassword ? 'pi-eye-slash' : 'pi-eye'
          } text-slate-400 text-base absolute right-3 top-1/2 -translate-y-1/2 cursor-pointer`}
          onClick={() => setShowPassword(prev => !prev)}
        />
      </div>

      {error && <p className="text-sm text-red-500">{error}</p>}
    </div>
  );
};

export default PasswordInput;
