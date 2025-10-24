import type { CountryData } from 'emoji-flags';
import { Dropdown, type DropdownChangeEvent } from 'primereact/dropdown';
import Flag from 'react-world-flags';
import type React from 'react';

type DropdownProps = React.ComponentProps<typeof Dropdown>;

interface Props extends Omit<DropdownProps, 'value' | 'onChange' | 'options'> {
  countries: CountryData[];
  value?: CountryData | null;
  onChange?: (e: DropdownChangeEvent) => void;
}

const CountryDropdown = ({ countries, value, onChange, ...rest }: Props) => {
  const countryOptionTemplate = (option: CountryData) => {
    return (
      <div className="flex items-center gap-2">
        <Flag code={option.code} className="w-10 h-10" />
        <span>{option.name}</span>
      </div>
    );
  };

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const selectedCountryTemplate = (option: CountryData, props: any) => {
    if (option) {
      return (
        <div className="flex items-center gap-2">
          {/* <Flag code={option.code} height={20} /> */}
          <span>{option.name}</span>
        </div>
      );
    }

    return <span>{props.placeholder}</span>;
  };

  return (
    <Dropdown
      value={value}
      onChange={onChange}
      options={countries}
      itemTemplate={countryOptionTemplate}
      valueTemplate={selectedCountryTemplate}
      optionLabel="name"
      {...rest}
    />
  );
};

export default CountryDropdown;
