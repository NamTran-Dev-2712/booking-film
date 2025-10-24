import React, { memo, useMemo } from 'react';
import { Card } from 'primereact/card';
import { Avatar } from 'primereact/avatar';
import { Carousel, type CarouselResponsiveOption } from 'primereact/carousel';
import { useTranslation } from 'react-i18next';

type Testimonial = {
  id: number | string;
  name: string;
  role: string;
  feedback: string;
  avatar: string;
};

type Props = {
  items?: Testimonial[];
  className?: string;
};

const DEFAULT_TESTIMONIALS: Testimonial[] = [
  {
    id: 1,
    name: 'Alice Johnson',
    role: 'Movie Enthusiast',
    feedback:
      'Eagle Cinema always gives me the best movie experience. The sound and picture quality are absolutely stunning!',
    avatar: 'https://randomuser.me/api/portraits/women/65.jpg',
  },
  {
    id: 2,
    name: 'David Smith',
    role: 'Film Critic',
    feedback:
      'The seating is super comfortable, and booking tickets online is incredibly easy. Highly recommended!',
    avatar: 'https://randomuser.me/api/portraits/men/32.jpg',
  },
  {
    id: 3,
    name: 'Sophia Lee',
    role: 'Student',
    feedback:
      'I love their exclusive promotions and membership program. Always feel valued as a customer.',
    avatar: 'https://randomuser.me/api/portraits/women/44.jpg',
  },
  {
    id: 4,
    name: 'Michael Chen',
    role: 'Entrepreneur',
    feedback:
      'A perfect place to relax after work. Great movie selection, food, and overall atmosphere.',
    avatar: 'https://randomuser.me/api/portraits/men/55.jpg',
  },
];

const TestimonialCard = memo(({ t }: { t: Testimonial }) => {
  return (
    <div className="p-3 h-full">
      <Card className="w-full h-full bg-gray-900 border border-gray-700 rounded-2xl shadow-md text-white">
        <div className="flex flex-col items-center p-5 md:p-6 text-center h-full">
          <Avatar
            image={t.avatar}
            imageAlt={`${t.name} avatar`}
            size="xlarge"
            shape="circle"
            className="mb-4 ring-2 ring-white/20"
            pt={{ image: { loading: 'lazy', referrerPolicy: 'no-referrer' } }}
          />
          <p className="italic text-gray-300 mb-4 grow">“{t.feedback}”</p>
          <h3 className="font-semibold text-lg">{t.name}</h3>
          <span className="text-sm text-gray-400">{t.role}</span>
        </div>
      </Card>
    </div>
  );
});
TestimonialCard.displayName = 'TestimonialCard';

const CustomerSayIntroduce: React.FC<Props> = ({ items, className }) => {
  const { t } = useTranslation('introduce');

  const data = items && items.length ? items : DEFAULT_TESTIMONIALS;

  const responsiveOptions: CarouselResponsiveOption[] = useMemo(
    () => [
      // ≥1536px
      { breakpoint: '2000px', numVisible: 4, numScroll: 1 },
      // ≥1280px
      { breakpoint: '1536px', numVisible: 3, numScroll: 1 },
      // ≥1024px
      { breakpoint: '1280px', numVisible: 3, numScroll: 1 },
      // ≥768px
      { breakpoint: '1024px', numVisible: 2, numScroll: 1 },
      // ≥640px
      { breakpoint: '768px', numVisible: 1, numScroll: 1 },
      // <640px
      { breakpoint: '640px', numVisible: 1, numScroll: 1 },
    ],
    []
  );

  const itemTemplate = (it: Testimonial) => <TestimonialCard t={it} />;

  return (
    <section
      className={`w-full px-4 md:px-6 lg:px-8 py-12 ${className ?? ''}`}
      aria-label={t('testimonials.title')}
    >
      <h2 className="text-3xl md:text-4xl font-bold mb-8 md:mb-10 text-center text-white">
        {t('testimonials.title')}
      </h2>

      <div className="max-w-7xl mx-auto">
        <Carousel
          value={data}
          itemTemplate={itemTemplate}
          numVisible={3}
          numScroll={1}
          circular
          autoplayInterval={5000}
          responsiveOptions={responsiveOptions}
          containerClassName="px-1 sm:px-2 md:px-4"
          className="custom-carousel"
          pt={{
            // tăng khả năng truy cập cho nút điều hướng & indicators
            previousButton: { 'aria-label': 'Previous testimonials' },
            nextButton: { 'aria-label': 'Next testimonials' },
            indicatorButton: { 'aria-label': 'Go to slide' },
          }}
        />
      </div>

      <style>{`
        .custom-carousel .p-carousel-prev,
        .custom-carousel .p-carousel-next {
          color: white;
          background: rgba(255, 255, 255, 0.1);
          border-radius: 9999px;
          backdrop-filter: saturate(120%) blur(2px);
        }
        .custom-carousel .p-carousel-prev:hover,
        .custom-carousel .p-carousel-next:hover {
          background: rgba(255, 255, 255, 0.2);
        }
        .custom-carousel .p-carousel-indicators {
          padding: 1rem 0;
          gap: .5rem;
        }
        .custom-carousel .p-carousel-indicator button {
          width: .6rem;
          height: .6rem;
          background-color: rgba(255, 255, 255, 0.35);
          transition: transform .2s ease;
        }
        .custom-carousel .p-carousel-indicator.p-highlight button {
          background-color: rgba(255, 255, 255, 0.9);
          transform: scale(1.1);
        }
      `}</style>
    </section>
  );
};

export default CustomerSayIntroduce;
