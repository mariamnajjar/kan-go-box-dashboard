import { createBrowserRouter } from "react-router-dom";

import LoginPage from "../features/auth/pages/LoginPage";

// Admin
import AdminLayout from "../layouts/admin/AdminLayout";
import ServicesPage from "../features/services/pages/ServicesPage";
import OrdersPage from "../features/orders/pages/OrdersPage";
import MoversPage from "../features/movers/pages/MoversPage";
import UsersPage from "../features/users/pages/UsersPage";
import DashboardPage from "../features/dashboard/pages/DashboardPage";
// Mover
import MoverDashboardPage from "../features/mover/pages/MoverDashboardPage";
import MoverLayout from "../layouts/mover/MoverLayout";
import MoverOrdersPage from "../features/mover/pages/MoverOrdersPage";
import MoverExecutionPage from "../features/mover/pages/MoverExecutionPage";

const router = createBrowserRouter([
  // تسجيل الدخول
  {
    path: "/",
    element: <LoginPage />,
  },
  {
    path: "/login",
    element: <LoginPage />,
  },

  // لوحة المدير
  {
    path: "/admin",
    element: <AdminLayout />,
    children: [
      { index: true, element: <DashboardPage /> },
      {
        path: "services",
        element: <ServicesPage />,
      },
      {
        path: "orders",
        element: <OrdersPage />,
      },
      {
        path: "movers",
        element: <MoversPage />,
      },
      { path: "users", element: <UsersPage /> },
    ],
  },

  // لوحة موظف النقل
  // لوحة موظف النقل
  {
    path: "/mover",
    element: <MoverLayout />,
    children: [
      {
        index: true,
        element: <MoverDashboardPage />,
      },
      {
        path: "orders",
        element: <MoverOrdersPage />,
      },
      {
        path: "execution/:id",
        element: <MoverExecutionPage />,
      },
    ],
  },
]);

export default router;
