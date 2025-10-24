import type { RouteObject } from 'react-router-dom';
import RegisterPage from '../pages/auth/register';
import LoginPage from '../pages/auth/login';
import ForgotPasswordPage from '../pages/auth/forgot-password';
import AuthCallback from '../pages/auth/callback-google';
import ResetPasswordPage from '../pages/auth/reset-password';

const AuthRoutes: RouteObject = {
  path: 'auth',
  children: [
    {
      path: 'register',
      element: <RegisterPage />,
    },
    {
      path: 'login',
      element: <LoginPage />,
    },
    {
      path: 'callback',
      element: <AuthCallback />,
    },
    {
      path: 'forgot-password',
      element: <ForgotPasswordPage />,
    },
    {
      path: 'reset-password',
      element: <ResetPasswordPage />,
    },
  ],
};

export default AuthRoutes;
