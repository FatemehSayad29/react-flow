import { Navigate, createBrowserRouter } from 'react-router';
import { Layout } from './routes/Layout';
import { NodeDetailRoute, nodeDetailLoader } from './routes/NodeDetailRoute';
import { RouteError } from './routes/RouteError';
import { TopologyIndexRoute } from './routes/TopologyIndexRoute';
import { TopologyRoute, topologyLoader } from './routes/TopologyRoute';

export const router = createBrowserRouter([
  {
    path: '/',
    Component: Layout,
    children: [
      { index: true, element: <Navigate to="/topology" replace /> },
      {
        path: 'topology',
        Component: TopologyRoute,
        loader: topologyLoader,
        errorElement: <RouteError />,
        children: [
          { index: true, Component: TopologyIndexRoute },
          {
            path: ':type/:id',
            Component: NodeDetailRoute,
            loader: nodeDetailLoader,
            errorElement: <RouteError />,
          },
        ],
      },
    ],
  },
]);
