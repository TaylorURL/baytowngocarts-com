import { Suspense } from "react";
import { Route, Routes as RouterRoutes } from "react-router-dom";
import MainLayout from "../layout/MainLayout.jsx";
import RouteFallback from "../shell/RouteFallback.jsx";
import {
  BARE_ROUTES,
  HomeView,
  ROUTES,
} from "../../constants/routes/RouteConstants.js";

const AppRoutes = () => (
  <Suspense fallback={<RouteFallback />}>
    <RouterRoutes>
      <Route path="/" element={<MainLayout />}>
        <Route index element={<HomeView />} />
        {ROUTES.map(({ path, Component }) => (
          <Route key={path} path={path} element={<Component />} />
        ))}
      </Route>
      {BARE_ROUTES.map(({ path, Component }) => (
        <Route key={path} path={path} element={<Component />} />
      ))}
    </RouterRoutes>
  </Suspense>
);

export default AppRoutes;
