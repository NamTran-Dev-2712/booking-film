import type { CustomArrowProps } from 'react-slick';

export const NextArrow = ({ onClick }: CustomArrowProps) => {
  return (
    <div
      onClick={onClick}
      className="hidden md:block absolute custom-next-arrow right-[-30px] top-1/2 -translate-y-1/2 z-10 text-white text-4xl cursor-pointer"
    >
      ❯
    </div>
  );
};

export const PrevArrow = ({ onClick }: CustomArrowProps) => {
  return (
    <div
      onClick={onClick}
      className="hidden md:block absolute custom-prev-arrow left-[-30px] top-1/2 -translate-y-1/2 z-10 text-white text-4xl cursor-pointer"
    >
      ❮
    </div>
  );
};
