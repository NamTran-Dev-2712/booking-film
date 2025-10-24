import { MoviePageComponent } from '../../components/features/movie/list.movie';
import HeaderTitle from '../../components/ui/title/header.title';

const MoviePage = () => {
  return (
    <>
      <HeaderTitle title="Phim điện ảnh" />
      <MoviePageComponent />
    </>
  );
};

export default MoviePage;
