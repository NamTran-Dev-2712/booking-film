import { useEffect, useRef } from 'react';

export interface Option<T> {
  label: string;
  value: T;
}

interface DropdownSelectorProps<T> {
  isActive?: boolean;
  label: string;
  value?: T;
  options: Option<T>[];
  open: boolean;
  hidden?: boolean;
  onToggle: (next: boolean) => void;
  onChange: (value: T) => void;
  equals?: (a: T | undefined, b: T) => boolean;
  getKey?: (opt: Option<T>) => React.Key;
}

export const DropdownSelector = <T,>({
  isActive = true,
  label,
  value,
  options,
  open,
  hidden,
  onToggle,
  onChange,
  equals,
  getKey,
}: DropdownSelectorProps<T>) => {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (!isActive) return; // KHÔNG làm gì nếu đang disable
      if (ref.current && !ref.current.contains(e.target as Node)) {
        if (open) onToggle(false);
      }
    };
    document.addEventListener('click', handleClickOutside);
    return () => document.removeEventListener('click', handleClickOutside);
  }, [open, onToggle, isActive]);

  const isEqual = equals ?? ((a: T | undefined, b: T) => a === b);
  const currentLabel = options.find(o => isEqual(value, o.value))?.label ?? label;

  return (
    <div className={`relative w-full ${hidden ? 'hidden md:block' : ''} md:w-50 lg:w-60`} ref={ref}>
      <button
        type="button"
        aria-haspopup="listbox"
        aria-expanded={isActive && open ? true : false}
        aria-disabled={!isActive}
        onClick={e => {
          if (!isActive) return;
          e.stopPropagation();
          onToggle(!open);
        }}
        className={[
          'flex items-center justify-between w-full min-w-30 px-2 py-2 font-semibold rounded-md border-2 transition',
          'border-[#663399]',
          isActive
            ? 'text-white bg-[#663399] hover:bg-[#7318cd] cursor-pointer'
            : 'text-white/60 bg-[#663399]/60 cursor-not-allowed',
        ].join(' ')}
        disabled={!isActive}
      >
        <span className="truncate text-sm  md:text-base lg:text-lg md:max-w-[15rem] block">
          {currentLabel}
        </span>
        <i className={`pi pi-chevron-${open ? 'up' : 'down'}`} />
      </button>

      {isActive && open && (
        <div
          role="listbox"
          className="absolute z-20 mt-1 w-full max-h-64 overflow-y-auto bg-white text-black rounded-lg shadow-lg border border-gray-200 custom-scroll"
        >
          {options.length === 0 ? (
            <span className="w-full text-left px-4 text-sm md:text-md lg:text-lg hover:bg-purple-100 hover:text-purple-700 transition">
              Không có lựa chọn
            </span>
          ) : (
            options.map((opt, idx) => (
              <button
                type="button"
                key={getKey ? getKey(opt) : (opt.label ?? idx)}
                onClick={() => {
                  onChange(opt.value);
                  onToggle(false);
                }}
                className="block cursor-pointer w-full text-left px-4 py-2 text-sm md:text-md lg:text-lg hover:bg-purple-100 hover:text-purple-700 transition"
                role="option"
              >
                {opt.label}
              </button>
            ))
          )}
        </div>
      )}
    </div>
  );
};
