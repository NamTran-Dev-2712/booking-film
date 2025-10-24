interface Props {
  color?: string;
  colorText?: string;
}

const Screen = ({ color, colorText }: Props) => {
  return (
    <div className="w-full relative">
      <svg className="w-full h-32" viewBox="0 0 500 120" xmlns="http://www.w3.org/2000/svg">
        <path
          id="curve"
          d="M10 100 Q250 10 490 100"
          fill="transparent"
          stroke={color || 'black'}
          strokeWidth="6"
          strokeLinecap="round"
        />
      </svg>

      <span
        className="text-xl absolute top-1/2 left-1/2 transform -translate-x-1/2"
        style={{ color: colorText || 'black' }}
      >
        Screen
      </span>
    </div>
  );
};

export default Screen;
