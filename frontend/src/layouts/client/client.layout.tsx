import { Outlet } from 'react-router-dom';
import Footer from './footer.client';
import BottomBar from './bottom-bar.client';
import { Header } from './header/header.client';
import { BookingPersistenceProvider } from '../../providers/booking-persist.provider';

const ClientLayout = () => {
  return (
    <div className="min-h-screen flex flex-col">
      <Header />
      <BookingPersistenceProvider />
      <div className="pt-15 md:pt-33">
        <main className="flex-1">
          <div className="w-full bg-gradient-to-l from-slate-900 via-[#13174E] to-slate-900 flex justify-center px-4 lg:p-0">
            <div className="w-full max-w-7xl flex flex-col items-center gap-2 justify-between">
              <Outlet />
            </div>
          </div>
        </main>
        <Footer />
      </div>
      <BottomBar />
    </div>
  );
};

export default ClientLayout;
