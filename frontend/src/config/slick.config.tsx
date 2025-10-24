import { NextArrow, PrevArrow } from '../components/ui/button/slick.button';
export const slickConfig = {
  dots: true,
  infinite: false,
  speed: 500,
  slidesToShow: 4,
  slidesToScroll: 4,
  arrows: true,
  nextArrow: <NextArrow />,
  prevArrow: <PrevArrow />,
  customPaging: () => (
    <div className="w-3 h-3 bg-slate-400 rounded-full mx-1 transition duration-300 hover:bg-slate-600" />
  ),
  appendDots: (dots: React.ReactNode) => (
    <div>
      <ul className="flex justify-center mt-4">{dots}</ul>
    </div>
  ),
  centerMode: false,
  centerPadding: '0px',
  responsive: [
    {
      breakpoint: 1200,
      settings: {
        slidesToScroll: 3,
        slidesToShow: 3,
      },
    },
    {
      breakpoint: 640,
      settings: {
        slidesToShow: 2,
        slidesToScroll: 2,
      },
    },
  ],
};
