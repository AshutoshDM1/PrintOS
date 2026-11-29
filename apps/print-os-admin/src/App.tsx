import { createBrowserRouter, RouterProvider } from 'react-router';
import AppProvider from '@/components/Provider';
import { ThemeProvider } from '@/components/theme-provider';
import { Toaster } from '@/components/ui/sonner';
import { TooltipProvider } from '@/components/ui/tooltip';
import { CatalogManager } from '@/modules/Catalog/CatalogManager';
import { ProductEditor } from '@/modules/Catalog/ProductEditor';
import { CustomersList } from '@/modules/Customers/CustomersList';
import { CustomerDetail } from '@/modules/Customers/CustomerDetail';
import { AdminOrdersList } from '@/modules/Orders/AdminOrdersList';
import { DraftsList } from '@/modules/Orders/DraftsList';
import { Dashboard } from '@/modules/Dashboard/Dashboard';
import { Overview } from '@/modules/Overview/Overview';
import { Profiles } from '@/modules/Profiles/Profiles';
import { Settings } from '@/modules/Settings/Settings';
import { SignIn } from '@/modules/Auth/SignIn/SignIn';
import { SignUp } from '@/modules/Auth/SignUp/SignUp';
import { AuthLayout, ErrorPage, RequireAuth } from '@/shared';

const router = createBrowserRouter([
  {
    element: <AuthLayout />,
    errorElement: <ErrorPage />,
    children: [
      {
        path: '/',
        element: <SignIn />,
      },
      {
        path: '/signup',
        element: <SignUp />,
      },
    ],
  },
  {
    element: <RequireAuth />,
    errorElement: <ErrorPage />,
    children: [
      {
        path: '/dashboard',
        element: <Dashboard />,
        children: [
          {
            index: true,
            element: <Overview />,
          },
          {
            path: 'customers',
            element: <CustomersList />,
          },
          {
            path: 'customers/:id',
            element: <CustomerDetail />,
          },
          {
            path: 'drafts',
            element: <DraftsList />,
          },
          {
            path: 'orders',
            element: <AdminOrdersList />,
          },
          {
            path: 'catalog',
            element: <CatalogManager />,
          },
          {
            path: 'catalog/products/:productId',
            element: <ProductEditor />,
          },
          {
            path: 'profiles',
            element: <Profiles />,
          },
          {
            path: 'settings',
            element: <Settings />,
          },
        ],
      },
    ],
  },
  {
    path: '*',
    element: <ErrorPage />,
  },
]);

function App() {
  return (
    <AppProvider>
      <ThemeProvider defaultTheme="dark" storageKey="vite-ui-theme">
        <TooltipProvider>
          <RouterProvider router={router} />
          <Toaster />
        </TooltipProvider>
      </ThemeProvider>
    </AppProvider>
  );
}

export default App;
