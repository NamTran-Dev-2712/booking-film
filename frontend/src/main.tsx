import { createRoot } from 'react-dom/client';
import { RouterProvider } from 'react-router-dom';
import router from './routes/route.index';
import { PrimeReactProvider } from 'primereact/api';
import { primeOptions } from './config/prime-react.config';
import './config/prime-react-locale-calendar.config';
import 'chart.js/auto';
// css
import './index.css';

createRoot(document.getElementById('root')!).render(
  <PrimeReactProvider value={primeOptions}>
    <RouterProvider router={router} />
  </PrimeReactProvider>
);
