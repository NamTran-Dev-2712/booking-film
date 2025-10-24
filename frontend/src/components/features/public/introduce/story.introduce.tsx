import { Image } from 'primereact/image';
import { useTranslation } from 'react-i18next';

const StoryIntroduce = () => {
  // namespace: introduce
  const { t } = useTranslation('introduce');

  return (
    <div className="flex flex-col items-center justify-center gap-6 px-4 md:px-0">
      {/* Title */}
      <h2 className="text-4xl font-bold mb-4 text-center">{t('story.title')}</h2>

      <p className="text-lg mb-4 text-center max-w-2xl">{t('story.intro')}</p>

      {/* Content */}
      <div className="flex flex-col md:flex-row justify-between items-center gap-6 w-full max-w-6xl">
        {/* Image */}
        <div className="order-1 md:order-2 w-full md:w-[45%] rounded-2xl overflow-hidden">
          <Image
            src="/src/assets/images/introduce-story.jpg"
            alt="Image"
            className="w-full h-64 md:h-auto object-cover"
          />
        </div>

        {/* Text content */}
        <div className="order-2 md:order-1 flex flex-col items-start gap-2 w-full md:w-[45%]">
          <span className="text-2xl font-bold text-red-500">{t('vision.title')}</span>

          <p>{t('vision.body')}</p>

          <span className="flex items-center gap-2">
            <i className="pi pi-star-fill text-yellow-500" />
            {t('vision.bullets.premium')}
          </span>

          <span className="flex items-center gap-2">
            <i className="pi pi-users text-blue-500" />
            {t('vision.bullets.customers')}
          </span>

          <span className="flex items-center gap-2">
            <i className="pi pi-video text-red-500" />
            {t('vision.bullets.latest')}
          </span>
        </div>
      </div>
    </div>
  );
};

export default StoryIntroduce;
