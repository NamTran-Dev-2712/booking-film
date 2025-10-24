// AuthCallback.tsx
import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { authService } from '../../services/auth/auth.service';

const AuthCallback = () => {
  const navigate = useNavigate();
  const profile = async () => {
    const res = await authService.getProfile();
    console.log(res);
    if (res.success) {
      navigate('/');
    } else {
      navigate('/auth/login');
    }
  };

  useEffect(() => {
    profile();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return <div>Đang đăng nhập, vui lòng chờ...</div>;
};

export default AuthCallback;
