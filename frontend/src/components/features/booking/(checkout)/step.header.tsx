import { Steps } from 'primereact/steps';
import type { MenuItem, MenuItemOptions } from 'primereact/menuitem';
import { useMemo } from 'react';

type Props = {
  labels: string[];
  activeIndex: number;
  onChange: (i: number) => void;
};

const StepsHeader = ({ labels, activeIndex }: Props) => {
  const makeItem = (label: string, stepIndex: number): MenuItem => ({
    label,
    template: (_item: MenuItem, opts: MenuItemOptions) => {
      const isActive = activeIndex === stepIndex;
      return (
        <button
          type="button"
          onClick={opts.onClick}
          className="group relative flex flex-col items-center focus:outline-none"
        >
          <div
            className={[
              'flex items-center justify-center w-10 h-10 rounded-full text-md font-bold',
              isActive
                ? 'bg-blue-500 border-blue-500 text-white shadow'
                : 'bg-gray-500 border-white/40 text-white/70',
            ].join(' ')}
          >
            {stepIndex + 1}
          </div>
          <div
            className={[
              'mt-2 text-[11px] md:text-lg font-title tracking-wide',
              isActive ? 'text-white' : 'text-white/70',
            ].join(' ')}
          >
            {label}
          </div>
        </button>
      );
    },
  });

  const items = useMemo<MenuItem[]>(
    () => labels.map((l, i) => makeItem(l, i)),
    [labels, activeIndex] // rebuild template to update active style
  );

  return <Steps model={items} activeIndex={activeIndex} readOnly={false} />;
};

export default StepsHeader;
