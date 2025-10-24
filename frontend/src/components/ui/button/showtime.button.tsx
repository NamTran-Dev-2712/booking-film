import dayjs from 'dayjs';
import { motion } from 'framer-motion';

interface ShowtimeButtonProps {
  id: number;
  releaseDateTime: Date;
  isFull: boolean;
  isActive?: boolean;
  onClick: (id: number) => void;
}

export const ShowtimeButton: React.FC<ShowtimeButtonProps> = ({
  id,
  releaseDateTime,
  isFull,
  isActive = false,
  onClick,
}) => {
  return (
    <motion.button
      whileTap={{ scale: 0.96 }}
      disabled={isFull}
      onClick={() => onClick(id)}
      className={[
        'px-3 md:px-4 py-1 md:py-2 rounded-md border transition',
        'text-sm md:text-base cursor-pointer',
        isFull
          ? 'opacity-40 cursor-not-allowed border-white/30 text-white/70'
          : isActive
            ? 'border-yellow-300 text-yellow-300 '
            : 'border-white text-white hover:bg-white/10',
      ].join(' ')}
      title={isFull ? 'Suất đã đầy' : ''}
    >
      {dayjs(releaseDateTime).format('HH:mm')}
    </motion.button>
  );
};
