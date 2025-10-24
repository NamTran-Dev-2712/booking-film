import { useNavigate, useLocation } from 'react-router-dom';

type QueryValue = string | number | boolean | null | undefined;
type QueryObject = Record<string, QueryValue>;

function useQueryUpdater() {
  const navigate = useNavigate();
  const { pathname, search } = useLocation();

  return (updates: QueryObject) => {
    const params = new URLSearchParams(search);

    Object.entries(updates).forEach(([key, value]) => {
      if (value === undefined || value === null || value === '') {
        params.delete(key);
      } else {
        params.set(key, String(value));
      }
    });

    navigate(`${pathname}?${params.toString()}`, { replace: true });
  };
}

export default useQueryUpdater;
