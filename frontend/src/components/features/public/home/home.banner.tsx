import { motion, AnimatePresence } from 'framer-motion';
import { useState } from 'react';
import { NavLink } from 'react-router-dom';

const images = [
  {
    itemImageSrc: '/src/assets/images/banner/web-banner-chung.jpg',
    path: '/movie',
  },
  {
    itemImageSrc: '/src/assets/images/banner/BANNER-WEB.jpg',
    path: '/movie',
  },
  {
    itemImageSrc: '/src/assets/images/banner/mang-me-di-bo-2.jpg',
    path: '/movie',
  },
];

export default function MovieBanner() {
  const [index, setIndex] = useState(0);

  const prevImage = () => {
    setIndex(prev => (prev - 1 + images.length) % images.length);
  };

  const nextImage = () => {
    setIndex(prev => (prev + 1) % images.length);
  };

  return (
    <div className="w-full relative rounded-xl overflow-hidden justify-center">
      {/* Container giữ tỉ lệ khung hình 16:9 */}
      <div className="relative w-full aspect-[10/3] md:min-h-67 rounded-md overflow-hidden">
        <AnimatePresence mode="wait">
          <motion.img
            key={images[index].itemImageSrc}
            src={images[index].itemImageSrc}
            alt="movie"
            initial={{ opacity: 0, scale: 1.05 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            transition={{ duration: 0.6 }}
            className="w-full h-full object-cover"
          />
        </AnimatePresence>

        {/* Overlay nút */}
        <div className="hidden md:block absolute bottom-10 right-20 z-10">
          <NavLink to={images[index].path}>
            <button className="bg-[#f3ea28] cursor-pointer border-none text-slate-800 text-md font-title gap-2 py-2 px-6 rounded-lg shadow-md hover:bg-yellow-400 hover:shadow-lg transition-all duration-200 flex items-center">
              ĐẶT VÉ NGAY
            </button>
          </NavLink>
        </div>

        {/* Nút chuyển trái/phải */}
        <button
          onClick={prevImage}
          className="absolute top-1/2 left-4 cursor-pointer transform -translate-y-1/2 z-20 text-white bg-black/50 hover:bg-black/70 p-2 rounded-full"
        >
          ❮
        </button>
        <button
          onClick={nextImage}
          className="absolute top-1/2 right-4 cursor-pointer transform -translate-y-1/2 z-20 text-white bg-black/50 hover:bg-black/70 p-2 rounded-full"
        >
          ❯
        </button>
      </div>
    </div>
  );
}
