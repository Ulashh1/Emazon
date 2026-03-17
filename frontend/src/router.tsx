import { createBrowserRouter } from 'react-router-dom';
import HomePage from './pages/home';
import ProductsPage from './pages/products';
import ProductDetailPage from './pages/ProductDetail';
import CartPage from './pages/cart';
import LoginPage from './pages/Login';
import RegisterPage from './pages/Register';
import ProfilePage from './pages/Profile';
import OrdersPage from './pages/Orders';
import { AdminProductsPage } from './pages/admin/products';
import { ProtectedRoute } from './components/routing/ProtectedRoute';
import { Navbar } from './components/layout/Navbar';
import { Outlet } from 'react-router-dom';

// Basit bir Layout bileşeni
const Layout = () => {
  return (
    <>
      <Navbar />
      <Outlet />
    </>
  );
};

export const router = createBrowserRouter([
  {
    path: '/',
    element: <Layout />,
    children: [
      {
        index: true,
        element: <HomePage />,
      },
      {
        path: 'products',
        element: <ProductsPage />,
      },
      {
        path: 'products/:id',
        element: <ProductDetailPage />,
      },
      {
        path: 'cart',
        element: <CartPage />,
      },
      {
        path: 'login',
        element: <LoginPage />,
      },
      {
        path: 'register',
        element: <RegisterPage />,
      },
      {
        path: 'profile',
        element: <ProtectedRoute><ProfilePage /></ProtectedRoute>,
      },
      {
        path: 'orders',
        element: <ProtectedRoute><OrdersPage /></ProtectedRoute>,
      },
      {
        path: 'admin/products',
        element: <ProtectedRoute adminOnly><AdminProductsPage /></ProtectedRoute>,
      },
    ],
  },
]); 