import { Card } from 'primereact/card';
import { Divider } from 'primereact/divider';
import { useTranslation } from 'react-i18next';

const WhyChooseIntroduce = () => {
  const { t } = useTranslation('introduce');

  const features = [
    {
      id: 1,
      icon: 'pi pi-star-fill text-yellow-500',
      title: t('why.cards.premium.title'),
      description: t('why.cards.premium.desc'),
    },
    {
      id: 2,
      icon: 'pi pi-video text-red-500',
      title: t('why.cards.selection.title'),
      description: t('why.cards.selection.desc'),
    },
    {
      id: 3,
      icon: 'pi pi-ticket text-green-500',
      title: t('why.cards.booking.title'),
      description: t('why.cards.booking.desc'),
    },
    {
      id: 4,
      icon: 'pi pi-gift text-blue-500',
      title: t('why.cards.offers.title'),
      description: t('why.cards.offers.desc'),
    },
  ];

  return (
    <div className="px-4 md:px-10 lg:px-20 py-12">
      {/* Title */}
      <h2 className="text-4xl font-bold mb-4 text-center">{t('why.title')}</h2>
      <p className="text-center text-gray-400 max-w-2xl mx-auto mb-12">{t('why.subtitle')}</p>

      {/* Grid Features */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
        {features.map(item => (
          <Card
            key={item.id}
            className="rounded-2xl shadow-lg border border-gray-700 bg-gray-900 text-white hover:shadow-xl transition duration-300"
          >
            <div className="flex flex-col items-center text-center p-6">
              <i className={`${item.icon} text-4xl mb-4`} />
              <h3 className="text-xl font-semibold mb-2">{item.title}</h3>
              <Divider className="w-12 mx-auto bg-gray-600" />
              <p className="text-sm text-gray-300">{item.description}</p>
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
};

export default WhyChooseIntroduce;
