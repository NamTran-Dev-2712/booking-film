import Select, {
  type MultiValue,
  type StylesConfig,
  components,
  type OptionProps,
  type MultiValueGenericProps,
} from 'react-select';

interface OptionType {
  id: number | string;
  name: string;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  [key: string]: any;
}

interface Props {
  options: OptionType[];
  value: OptionType[];
  onChange: (options: OptionType[]) => void;
  placeholder?: string;
  customStyles?: StylesConfig<OptionType, true>;
  image?: boolean;
  optionImage?: string;
  onMenuScrollToBottom?: () => void;
  onInputChange?: (newValue: string) => void;
  isLoading?: boolean;
}

const defaultStyles: StylesConfig<OptionType, true> = {
  control: provided => ({
    ...provided,
    borderRadius: '8px',
    padding: '4px 8px',
    minHeight: '42px',
    borderColor: '#ccc',
    boxShadow: 'none',
    fontSize: '14px',
    '&:hover': {
      borderColor: '#888',
    },
  }),
  multiValue: provided => ({
    ...provided,
    backgroundColor: '#e5f1ff',
    borderRadius: '6px',
    padding: '0 4px',
    display: 'flex',
    alignItems: 'center',
  }),
  multiValueLabel: provided => ({
    ...provided,
    color: '#0056b3',
  }),
  multiValueRemove: provided => ({
    ...provided,
    color: '#0056b3',
    ':hover': {
      backgroundColor: '#cce4ff',
      color: '#003d80',
    },
  }),
};

// ✅ Custom Option
const createCustomOption =
  (image?: boolean, optionImage?: string) => (props: OptionProps<OptionType, true>) => {
    const { data } = props;
    return (
      <components.Option {...props}>
        <div className="flex items-center gap-2">
          {image && data[optionImage ?? ''] && (
            <img
              src={String(data[optionImage ?? ''])}
              alt={data.name}
              style={{
                width: 20,
                height: 20,
                objectFit: 'cover',
                marginRight: 8,
                borderRadius: '4px',
              }}
            />
          )}
          {data.name}
        </div>
      </components.Option>
    );
  };

// ✅ Custom MultiValueLabel
const createCustomMultiValueLabel =
  (image?: boolean, optionImage?: string) => (props: MultiValueGenericProps<OptionType>) => {
    const { data } = props;
    return (
      <components.MultiValueLabel {...props}>
        <div className="flex items-center gap-2">
          {image && data[optionImage ?? ''] && (
            <img
              src={String(data[optionImage ?? ''])}
              alt={data.name}
              style={{
                width: 16,
                height: 16,
                objectFit: 'cover',
                marginRight: 4,
                borderRadius: '3px',
              }}
            />
          )}
          {data.name}
        </div>
      </components.MultiValueLabel>
    );
  };

const MultiSelect = ({
  options,
  value,
  onChange,
  placeholder,
  customStyles,
  image = false,
  optionImage,
  onMenuScrollToBottom,
  onInputChange,
  isLoading = false,
}: Props) => {
  const handleChange = (selected: MultiValue<OptionType>) => {
    onChange(selected as OptionType[]);
  };

  return (
    <Select<OptionType, true>
      options={options}
      value={value}
      onChange={handleChange}
      getOptionValue={option => option.id.toString()}
      getOptionLabel={option => option.name}
      isMulti
      closeMenuOnSelect={false}
      placeholder={placeholder ?? 'Select...'}
      styles={customStyles ?? defaultStyles}
      components={{
        Option: createCustomOption(image, optionImage),
        MultiValueLabel: createCustomMultiValueLabel(image, optionImage),
      }}
      onMenuScrollToBottom={onMenuScrollToBottom}
      onInputChange={onInputChange}
      isLoading={isLoading}
    />
  );
};

export default MultiSelect;
