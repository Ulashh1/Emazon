import { useState, useEffect } from 'react';
import {
  AppBar,
  Box,
  Toolbar,
  IconButton,
  Typography,
  Menu,
  Container,
  Avatar,
  Button,
  Tooltip,
  MenuItem,
  Badge,
  useScrollTrigger,
  TextField,
  InputAdornment,
  Paper,
  ClickAwayListener,
  Popper,
  Grow,
  MenuList,
  alpha,
  ListItemText,
  Divider,
  CircularProgress
} from '@mui/material';
import { useTranslation } from 'react-i18next';
import { useNavigate, useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import MenuIcon from '@mui/icons-material/Menu';
import ShoppingCartIcon from '@mui/icons-material/ShoppingCart';
import PersonIcon from '@mui/icons-material/Person';
import LocalShippingIcon from '@mui/icons-material/LocalShipping';
import SearchIcon from '@mui/icons-material/Search';
import ClearIcon from '@mui/icons-material/Clear';
import { useAuth } from '../../contexts/AuthContext';
import { useCart } from '../../contexts/CartContext';
import { LanguageSwitcher } from './LanguageSwitcher';
import { productService } from '../../services/productService';
import { Product } from '../../types/product';
import AddressButton from '../common/AddressButton';

const MotionAppBar = motion(AppBar);

interface NavbarProps {
  window?: () => Window;
}

export const Navbar = (props: NavbarProps) => {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const location = useLocation();
  const { isAuthenticated, user, profile, logout } = useAuth();
  const { cartItems } = useCart();
  const [anchorElNav, setAnchorElNav] = useState<null | HTMLElement>(null);
  const [anchorElUser, setAnchorElUser] = useState<null | HTMLElement>(null);
  const [isScrolled, setIsScrolled] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [showSearchResults, setShowSearchResults] = useState(false);
  const [searchAnchorEl, setSearchAnchorEl] = useState<null | HTMLElement>(null);
  const [searchResults, setSearchResults] = useState<Product[]>([]);
  const [isSearching, setIsSearching] = useState(false);

  const isHomePage = location.pathname === '/';
  const isProductsPage = location.pathname === '/products';

  useEffect(() => {
    console.log('Navbar - Profil:', profile);
    console.log('Navbar - User:', user);
  }, [profile, user]);

  useEffect(() => {
    setShowSearchResults(false);
  }, [location.pathname]);

  const trigger = useScrollTrigger({
    target: props.window ? props.window() : undefined,
  });

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 50);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const handleOpenNavMenu = (event: React.MouseEvent<HTMLElement>) => {
    setAnchorElNav(event.currentTarget);
  };
  const handleOpenUserMenu = (event: React.MouseEvent<HTMLElement>) => {
    if (anchorElUser) {
      setAnchorElUser(null);
    } else {
      setAnchorElUser(event.currentTarget);
    }
  };

  const handleCloseNavMenu = () => {
    setAnchorElNav(null);
  };

  const handleCloseUserMenu = () => {
    setAnchorElUser(null);
  };

  const handleNavigate = (path: string) => {
    navigate(path);
    handleCloseNavMenu();
  };

  const handleLogout = () => {
    logout();
    handleCloseUserMenu();
    navigate('/');
  };

  // Arama sonuçlarını getir
  useEffect(() => {
    const fetchSearchResults = async () => {
      if (searchQuery.trim().length < 2) {
        setSearchResults([]);
        return;
      }

      setIsSearching(true);
      try {
        // Tüm ürünleri getir ve istemci tarafında filtrele
        const allProducts = await productService.getProducts();
        
        // İsim, açıklama veya kategoriye göre filtrele
        const query = searchQuery.toLowerCase().trim();
        const filtered = allProducts.filter(product => 
          product.name.toLowerCase().includes(query) || 
          product.description.toLowerCase().includes(query) || 
          product.category.toLowerCase().includes(query)
        );
        
        // En fazla 5 sonuç göster
        setSearchResults(filtered.slice(0, 5));
      } catch (error) {
        console.error('Arama sonuçları getirilirken hata oluştu:', error);
        setSearchResults([]);
      } finally {
        setIsSearching(false);
      }
    };

    const timer = setTimeout(() => {
      if (searchQuery.trim()) {
        fetchSearchResults();
      }
    }, 300); // Debounce için 300ms bekle

    return () => clearTimeout(timer);
  }, [searchQuery]);

  const handleSearch = (event: React.FormEvent) => {
    event.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/products?search=${encodeURIComponent(searchQuery)}`);
      setShowSearchResults(false);
    }
  };

  const handleSearchFocus = (event: React.FocusEvent<HTMLInputElement>) => {
    setSearchAnchorEl(event.currentTarget);
    if (searchQuery.trim()) {
      setShowSearchResults(true);
    }
  };

  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    setSearchQuery(value);
    if (value.trim() !== '') {
      setShowSearchResults(true);
    } else {
      setShowSearchResults(false);
    }
  };

  const handleSearchClose = () => {
    setShowSearchResults(false);
  };

  const handleProductClick = (productId: string) => {
    navigate(`/products/${productId}`);
    setShowSearchResults(false);
    setSearchQuery('');
  };

  const pages = [
    { title: t('nav.home'), path: '/' },
    { title: t('nav.products'), path: '/products' }
  ];

  return (
    <MotionAppBar
      position="fixed"
      initial={{ y: -100 }}
      animate={{ y: 0 }}
      transition={{ type: "spring", stiffness: 100 }}
      sx={{
        backgroundColor: isHomePage ? (isScrolled ? 'rgb(45, 51, 107)' : 'transparent') : 'rgb(45, 51, 107)',
        boxShadow: isHomePage ? (isScrolled ? 1 : 'none') : 1,
        transition: 'all 0.3s ease',
        backdropFilter: isHomePage ? (isScrolled ? 'blur(10px)' : 'none') : 'blur(10px)',
        zIndex: 1100
      }}
    >
      <Container maxWidth="xl">
        <Toolbar disableGutters>
          {/* Logo - Desktop */}
          <Typography
            variant="h6"
            noWrap
            component={motion.div}
            whileHover={{ scale: 1.05 }}
            sx={{
              mr: 2,
              display: { xs: 'none', md: 'flex' },
              fontWeight: 700,
              color: 'white',
              textDecoration: 'none',
              cursor: 'pointer',
            }}
            onClick={() => navigate('/')}
          >
            EMOZON
          </Typography>

          {/* Mobile Menu */}
          <Box sx={{ flexGrow: 1, display: { xs: 'flex', md: 'none' } }}>
            <IconButton
              size="large"
              onClick={handleOpenNavMenu}
              color="inherit"
            >
              <MenuIcon />
            </IconButton>
            <Menu
              anchorEl={anchorElNav}
              open={Boolean(anchorElNav)}
              onClose={handleCloseNavMenu}
              sx={{
                display: { xs: 'block', md: 'none' },
              }}
            >
              {pages.map((page) => (
                <MenuItem
                  key={page.path}
                  onClick={() => handleNavigate(page.path)}
                >
                  <Typography textAlign="center">{page.title}</Typography>
                </MenuItem>
              ))}
            </Menu>
          </Box>

          {/* Logo - Mobile */}
          <Typography
            variant="h6"
            noWrap
            component={motion.div}
            whileHover={{ scale: 1.05 }}
            sx={{
              mr: 2,
              display: { xs: 'flex', md: 'none' },
              flexGrow: 1,
              fontWeight: 700,
              color: 'white',
              textDecoration: 'none',
              cursor: 'pointer',
            }}
            onClick={() => navigate('/')}
          >
            EMOZON
          </Typography>

          {/* Desktop Menu */}
          <Box sx={{ display: { xs: 'none', md: 'flex' } }}>
            {pages.map((page) => (
              <Button
                component={motion.button}
                key={page.path}
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => handleNavigate(page.path)}
                sx={{
                  my: 2,
                  mx: 1,
                  color: 'white',
                  display: 'block',
                  position: 'relative',
                  '&::after': {
                    content: '""',
                    position: 'absolute',
                    width: '0%',
                    height: '2px',
                    bottom: 0,
                    left: '50%',
                    transform: 'translateX(-50%)',
                    backgroundColor: 'white',
                    transition: 'width 0.3s ease',
                  },
                  '&:hover::after': {
                    width: '100%',
                  },
                }}
              >
                {page.title}
              </Button>
            ))}
          </Box>

          {/* Adres Butonu */}
          <Box sx={{ 
            ml: 1,
            mr: 'auto', 
            display: { 
              xs: 'none', 
              md: isHomePage ? 'none' : 'flex' 
            } 
          }}>
            <AddressButton defaultAddress={
              profile?.addresses && profile.addresses.length > 0 
                ? profile.addresses.find(addr => addr.isDefault) || profile.addresses[0] 
                : null
            } />
          </Box>

          {/* Arama Çubuğu - Desktop */}
          {isProductsPage && (
            <Box 
              component="form" 
              onSubmit={handleSearch}
              sx={{ 
                flexGrow: 1, 
                display: { xs: 'none', md: 'flex' },
                justifyContent: 'center',
                position: 'absolute',
                left: 'calc(50% + 2rem)',
                transform: 'translateX(-50%)',
                width: '40%',
                zIndex: 1000
              }}
            >
              <Box sx={{ position: 'relative', width: '100%' }}>
                <TextField
                  fullWidth
                  placeholder={t('nav.search')}
                  value={searchQuery}
                  onChange={handleSearchChange}
                  onFocus={handleSearchFocus}
                  size="small"
                  autoFocus={false}
                  InputProps={{
                    startAdornment: (
                      <InputAdornment position="start">
                        <SearchIcon sx={{ color: 'white' }} />
                      </InputAdornment>
                    ),
                    endAdornment: searchQuery && (
                      <InputAdornment position="end">
                        <IconButton
                          size="small"
                          onClick={() => {
                            setSearchQuery('');
                            const searchInput = searchAnchorEl as HTMLInputElement;
                            if (searchInput) searchInput.focus();
                          }}
                          sx={{ color: 'white' }}
                        >
                          <ClearIcon fontSize="small" />
                        </IconButton>
                      </InputAdornment>
                    ),
                    sx: {
                      color: 'white',
                      borderRadius: 2,
                      backgroundColor: alpha('#ffffff', 0.15),
                      '&:hover': {
                        backgroundColor: alpha('#ffffff', 0.25),
                        cursor: 'text'
                      },
                      '& .MuiOutlinedInput-notchedOutline': {
                        borderColor: 'transparent'
                      },
                      '&:hover .MuiOutlinedInput-notchedOutline': {
                        borderColor: 'white'
                      },
                      '&.Mui-focused .MuiOutlinedInput-notchedOutline': {
                        borderColor: 'white'
                      },
                      '&::placeholder': {
                        color: 'white',
                        opacity: 0.7
                      },
                      '& .MuiInputBase-input': {
                        cursor: 'text'
                      }
                    }
                  }}
                  onClick={(e) => {
                    e.currentTarget.focus();
                  }}
                  sx={{
                    '& .MuiInputBase-root': {
                      cursor: 'text'
                    }
                  }}
                />
                <Popper
                  open={showSearchResults}
                  anchorEl={searchAnchorEl}
                  role={undefined}
                  placement="bottom-start"
                  transition
                  disablePortal
                  style={{ width: searchAnchorEl?.offsetWidth, zIndex: 1400 }}
                >
                  {({ TransitionProps, placement }) => (
                    <Grow
                      {...TransitionProps}
                      style={{
                        transformOrigin: 'top left',
                      }}
                    >
                      <Paper elevation={3} sx={{ mt: 1, maxHeight: 400, overflow: 'auto' }}>
                        <ClickAwayListener onClickAway={handleSearchClose}>
                          <MenuList autoFocusItem={false}>
                            {isSearching ? (
                              <Box sx={{ display: 'flex', justifyContent: 'center', p: 2 }}>
                                <CircularProgress size={24} />
                              </Box>
                            ) : searchResults.length > 0 ? (
                              <>
                                {searchResults.map((product) => (
                                  <MenuItem 
                                    key={product._id} 
                                    onClick={() => handleProductClick(product._id)}
                                    sx={{ 
                                      py: 1,
                                      display: 'flex',
                                      alignItems: 'center'
                                    }}
                                  >
                                    <Box 
                                      component="img" 
                                      src={product.image} 
                                      alt={product.name}
                                      sx={{ 
                                        width: 40, 
                                        height: 40, 
                                        mr: 2,
                                        objectFit: 'contain',
                                        borderRadius: 1
                                      }} 
                                    />
                                    <Box>
                                      <Typography variant="body2" noWrap>
                                        {product.name}
                                      </Typography>
                                      <Typography 
                                        variant="caption" 
                                        color="text.secondary"
                                        sx={{ display: 'block' }}
                                      >
                                        {t('products.price', { price: product.price })}
                                      </Typography>
                                    </Box>
                                  </MenuItem>
                                ))}
                                <Divider />
                              </>
                            ) : searchQuery.trim().length > 0 ? (
                              <MenuItem disabled>
                                <Typography variant="body2" color="text.secondary">
                                  {t('products.noResults')}
                                </Typography>
                              </MenuItem>
                            ) : null}
                            
                            <MenuItem onClick={() => {
                              handleSearch(new Event('submit') as any);
                            }}>
                              <SearchIcon fontSize="small" sx={{ mr: 1 }} />
                              <Typography variant="body2">
                                {searchQuery ? `"${searchQuery}" için ara` : 'Ara'}
                              </Typography>
                            </MenuItem>
                          </MenuList>
                        </ClickAwayListener>
                      </Paper>
                    </Grow>
                  )}
                </Popper>
              </Box>
            </Box>
          )}

          {/* Arama Çubuğu - Mobile */}
          {isProductsPage && (
            <Box sx={{ display: { xs: 'flex', md: 'none' }, mr: 2 }}>
              <IconButton
                color="inherit"
                onClick={() => navigate('/products')}
              >
                <SearchIcon />
              </IconButton>
            </Box>
          )}

          {/* Right Side Menu */}
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, ml: 'auto' }}>
            <LanguageSwitcher />
            
            {isAuthenticated ? (
              <>
                {/* Sepet Butonu */}
                <Tooltip title={t('nav.cart')}>
                  <IconButton
                    component={motion.button}
                    whileHover={{ scale: 1.1 }}
                    whileTap={{ scale: 0.9 }}
                    color="inherit"
                    onClick={() => navigate('/cart')}
                  >
                    <Badge badgeContent={cartItems.length} color="error">
                      <ShoppingCartIcon />
                    </Badge>
                  </IconButton>
                </Tooltip>

                {/* Profil Menüsü */}
                <Box sx={{ flexGrow: 0, position: 'relative', zIndex: 1200 }}>
                  <Button 
                    onClick={handleOpenUserMenu} 
                    variant="text"
                    sx={{ 
                      color: 'white',
                      textTransform: 'none',
                      position: 'relative',
                      zIndex: 1200,
                      fontWeight: 500,
                      px: 2,
                      py: 1,
                      borderRadius: 2,
                      '&:hover': {
                        backgroundColor: 'rgba(255, 255, 255, 0.1)',
                      },
                    }}
                  >
                    {profile?.firstName || user?.email?.split('@')[0]}
                  </Button>
                  <Menu
                    sx={{ mt: '45px', zIndex: 1300 }}
                    anchorEl={anchorElUser}
                    anchorOrigin={{
                      vertical: 'top',
                      horizontal: 'right',
                    }}
                    keepMounted
                    transformOrigin={{
                      vertical: 'top',
                      horizontal: 'right',
                    }}
                    open={Boolean(anchorElUser)}
                    onClose={handleCloseUserMenu}
                  >
                    <MenuItem onClick={() => {
                      handleCloseUserMenu();
                      navigate('/profile');
                    }}>
                      <Typography textAlign="center">{t('nav.profile')}</Typography>
                    </MenuItem>
                    <MenuItem onClick={handleLogout}>
                      <Typography textAlign="center">{t('nav.logout')}</Typography>
                    </MenuItem>
                  </Menu>
                </Box>
              </>
            ) : (
              <Button
                component={motion.button}
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => navigate('/login')}
                startIcon={<PersonIcon />}
                variant="outlined"
                sx={{
                  color: 'white',
                  borderColor: 'white',
                  '&:hover': {
                    borderColor: 'white',
                    backgroundColor: 'rgba(255, 255, 255, 0.1)',
                  },
                }}
              >
                {t('nav.login')}
              </Button>
            )}
          </Box>
        </Toolbar>
      </Container>
    </MotionAppBar>
  );
};
