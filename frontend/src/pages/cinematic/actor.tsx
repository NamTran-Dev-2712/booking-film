// src/pages/cinematic/ActorPage.tsx
import { useTranslation } from 'react-i18next';
import ListActor from '../../components/features/cinematic/participant/actor/list.actor';
import HeaderTitle from '../../components/ui/title/header.title';

const ActorPage = () => {
  const { t } = useTranslation('participant');

  return (
    <>
      <HeaderTitle title={t('page.titleActor')} />
      <ListActor />
    </>
  );
};

export default ActorPage;
