import { useTranslation } from 'react-i18next';
import ListDirector from '../../components/features/cinematic/participant/director/list.director';
import HeaderTitle from '../../components/ui/title/header.title';

const DirectorPage = () => {
  const { t } = useTranslation('participant');

  return (
    <>
      <HeaderTitle title={t('page.titleDirector')} />
      <ListDirector />
    </>
  );
};

export default DirectorPage;
