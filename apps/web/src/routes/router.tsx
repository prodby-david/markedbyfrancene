import { createBrowserRouter } from 'react-router';
import { adminRoutes } from './adminRoutes';
import { clientRoutes } from './clientRoutes';
import { publicRoutes } from './publicRoutes';

export const router = createBrowserRouter([
  ...clientRoutes,
  ...adminRoutes,
  ...publicRoutes,
]);
