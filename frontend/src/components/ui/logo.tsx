import { Image } from 'primereact/image';
import { NavLink } from 'react-router-dom';

interface LogoProps {
  size?: 'md' | 'lg';
}
const Logo = ({ size = 'md' }: LogoProps) => {
  return (
    <NavLink to={'/'}>
      <div className="flex items-center">
        <Image
          src="/src/assets/images/logo-design.png"
          alt="Logo"
          className={`${size === 'lg' ? 'w-20 md:w-30' : 'w-15 md:w-20'} h-auto`}
          imageClassName="object-contain"
        />
        <div className="leading-tight flex flex-col item">
          <span
            className={`block font-serif font-black ${
              size === 'lg' ? 'text-2xl md:text-3xl' : 'text-xs md:text-2xl'
            } text-slate-100 tracking-[0.02em] leading-[1.2] overflow-visible`}
          >
            Eagle Cinema
          </span>
          <p className="text-[11px] md:text-sm text-slate-400 italic">Booking Web</p>
        </div>
      </div>
    </NavLink>
  );
};

export default Logo;
