import ComingMovie from '../../components/features/public/home/coming-movie';
import MovieBanner from '../../components/features/public/home/home.banner';
import QuickBooking from '../../components/features/public/home/home.quick-booking';
import ShowingMovie from '../../components/features/public/home/showing-movie';

const HomePage = () => {
  return (
    <>
      <MovieBanner />
      <QuickBooking />
      <ShowingMovie />
      <ComingMovie />
    </>
  );
};

export default HomePage;
