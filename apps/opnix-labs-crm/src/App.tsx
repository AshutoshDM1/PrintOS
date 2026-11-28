import { createBrowserRouter, RouterProvider } from 'react-router';
import AppProvider from '@/components/Provider';
import { ThemeProvider } from '@/components/theme-provider';
import { Toaster } from '@/components/ui/sonner';
import { TooltipProvider } from '@/components/ui/tooltip';
import { AllBlogs } from '@/modules/Blogs/AllBlogs/AllBlogs';
import { McpServer } from '@/modules/Blogs/McpServer/McpServer';
import { ScheduledBlogs } from '@/modules/Blogs/ScheduledBlogs/ScheduledBlogs';
import { SingleBlog } from '@/modules/Blogs/SingleBlog/SingleBlog';
import { TrashBlogs } from '@/modules/Blogs/TrashBlogs/TrashBlogs';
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
            path: 'blogs',
            element: <AllBlogs />,
          },
          {
            path: 'blogs/scheduled',
            element: <ScheduledBlogs />,
          },
          {
            path: 'blogs/trash',
            element: <TrashBlogs />,
          },
          {
            path: 'blogs/mcp',
            element: <McpServer />,
          },
          {
            path: 'blogs/:id',
            element: <SingleBlog />,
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
