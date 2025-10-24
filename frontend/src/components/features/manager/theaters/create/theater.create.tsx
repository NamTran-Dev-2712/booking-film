import { useEffect } from 'react';
import { useTheaterState } from '../../../../../stores/management/theater/theater.store';
import TheaterForm from '../theater.form';
import TheaterSetupSeat from '../theater.setup-seat';

const TheaterCreate = () => {
  const { isGenerate, resetTheater } = useTheaterState();

  useEffect(() => {
    resetTheater();
  }, [resetTheater]);

  return (
    <div className="w-full flex flex-col items-center justify-around gap-6 p-4 md:p-8">
      {/* title */}
      <h1 className="text-2xl md:text-3xl font-bold tracking-wider text-gray-800">
        Create New Theater
      </h1>

      <TheaterForm />
      {isGenerate && <TheaterSetupSeat />}
    </div>
  );
};

export default TheaterCreate;
