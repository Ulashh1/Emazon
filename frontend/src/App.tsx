import { BrowserRouter as Router, Routes, Route, useLocation } from 'react-router-dom';
import { ThemeProvider } from '@mui/material/styles';
import CssBaseline from '@mui/material/CssBaseline';
import { useEffect } from 'react';
import './styles/app.css';
import './i18n';
import { theme } from './styles/theme';
import { AuthProvider } from './contexts/AuthContext';
import { CartProvider } from './contexts/CartContext';
import { CurrencyProvider, useCurrency } from './contexts/CurrencyContext';

// Pages
import Home from './pages/home';
import Login from './pages/Login';
import Register from './pages/Register';
import Products from './pages/Products';
import ProductDetail from './pages/ProductDetail';
import Cart from './pages/cart';
import Orders from './pages/Orders';
import Profile from './pages/Profile';
import Admin from './pages/Admin';
import SellerApplication from './pages/SellerApplication';
import SellerApplicationsManagement from './pages/admin/SellerApplicationsManagement';

// Components
import { Navbar } from './components/layout/Navbar';
import { Outlet } from 'react-router-dom';

// Layout bileşeni ve otomatik kur güncelleyici
const Layout = () => {
  const { refreshRates } = useCurrency();
  const location = useLocation();
  
  // 60 dakikada bir kur bilgisini güncelle
  useEffect(() => {
    // Sayfa ilk yüklendiğinde kur bilgisini güncelle
    refreshRates();
    
    // Her 60 dakikada bir kur bilgisini güncelle
    const intervalId = setInterval(() => {
      console.log('Kur bilgisi otomatik güncelleniyor...');
      refreshRates();
    }, 60 * 60 * 1000); // 60 dakika
    
    return () => clearInterval(intervalId);
  }, [refreshRates]);
  
  // Sayfa değiştiğinde kur bilgisinin güncel olup olmadığını kontrol et
  useEffect(() => {
    const lastFetchTime = localStorage.getItem('emozon_last_fetch_time');
    if (lastFetchTime) {
      const timeSinceLastFetch = Date.now() - parseInt(lastFetchTime, 10);
      // Son güncellemeden bu yana 60 dakikadan fazla zaman geçtiyse güncelle
      if (timeSinceLastFetch > 60 * 60 * 1000) {
        refreshRates();
      }
    } else {
      // Hiç güncellenmediyse güncelle
      refreshRates();
    }
  }, [location.pathname, refreshRates]);
  
  return (
    <>
      <Navbar />
      <Outlet />
    </>
  );
};

const App = () => {
  return (
    <Router>
      <ThemeProvider theme={theme}>
        <CssBaseline />
        <AuthProvider>
          <CartProvider>
            <CurrencyProvider>
              <div className="app">
                <Routes>
                  <Route path="/" element={<Layout />}>
                    <Route index element={<Home />} />
                    <Route path="products" element={<Products />} />
                    <Route path="products/:id" element={<ProductDetail />} />
                    <Route path="cart" element={<Cart />} />
                    <Route path="orders" element={<Orders />} />
                    <Route path="profile" element={<Profile />} />
                    <Route path="seller-application" element={<SellerApplication />} />
                    <Route path="admin" element={<Admin />} />
                    <Route path="admin/seller-applications" element={<SellerApplicationsManagement />} />
                    <Route path="login" element={<Login />} />
                    <Route path="register" element={<Register />} />
                  </Route>
                </Routes>
              </div>
            </CurrencyProvider>
          </CartProvider>
        </AuthProvider>
      </ThemeProvider>
    </Router>
  );
};

export default App;
