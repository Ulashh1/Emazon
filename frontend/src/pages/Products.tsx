import { useState, useEffect } from 'react';
import {
  Box,
  Container,
  Typography,
  Grid,
  Button,
  Paper,
  CircularProgress,
  useTheme,
  Avatar,
  Divider,
  IconButton,
  TextField,
  InputAdornment,
  Chip,
  Rating,
  Tooltip
} from '@mui/material';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Product } from '../types/product';
import { productService } from '../services/productService';
import { useCart } from '../contexts/CartContext';
import { useCurrency } from '../contexts/CurrencyContext';
import {
  LocalOffer,
  ShoppingBag,
  CardGiftcard,
  LocalShipping,
  Favorite,
  CreditCard,
  Notifications,
  ArrowForward,
  Star,
  Search,
  FilterList,
  ShoppingCart
} from '@mui/icons-material';
import ProductSlider from '../components/products/ProductSlider';

const MotionBox = motion(Box);
const MotionPaper = motion(Paper);
const MotionGrid = motion(Grid);

function Products() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const theme = useTheme();
  const { addToCart } = useCart();
  const { formatPriceSync, refreshRates } = useCurrency();
  const [featuredProducts, setFeaturedProducts] = useState<Product[]>([]);
  const [popularProducts, setPopularProducts] = useState<Product[]>([]);
  const [newProducts, setNewProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [categories, setCategories] = useState<string[]>([]);
  const [selectedCategory, setSelectedCategory] = useState('all');

  useEffect(() => {
    const fetchProducts = async () => {
      try {
        setLoading(true);
        
        // Kur bilgisinin güncel olduğundan emin olmak için yenile
        await refreshRates();
        
        const [data, categoriesData] = await Promise.all([
          productService.getProducts(),
          productService.getCategories()
        ]);
        
        // Öne çıkan ürünler
        setFeaturedProducts(data.slice(0, 4));
        
        // Popüler ürünler (rating'e göre sıralı)
        const sortedByRating = [...data].sort((a, b) => b.rating - a.rating);
        setPopularProducts(sortedByRating.slice(0, 8));
        
        // Yeni ürünler (rastgele)
        const shuffled = [...data].sort(() => 0.5 - Math.random());
        setNewProducts(shuffled.slice(0, 8));
        
        setCategories(categoriesData);
      } catch (error) {
        console.error('Ürünleri getirirken hata oluştu:', error);
        setError(t('products.loadError'));
      } finally {
        setLoading(false);
      }
    };

    fetchProducts();
  }, [t, refreshRates]);

  const handleAddToCart = async (productId: string) => {
    try {
      await addToCart(productId);
      // Başarılı bildirim göster
    } catch (err) {
      // Hata bildirim göster
    }
  };

  // Kategori ikonları
  const categoryIcons = [
    {
      id: 'discounted',
      title: t('products.categories.discounted', { defaultValue: 'İndirimli Ürünler' }),
      icon: <LocalOffer sx={{ fontSize: 40, color: theme.palette.primary.main }} />,
      color: '#E3F2FD',
      link: '/products?discount=true'
    },
    {
      id: 'popular',
      title: t('products.categories.popular', { defaultValue: 'Popüler Ürünler' }),
      icon: <ShoppingBag sx={{ fontSize: 40, color: theme.palette.primary.main }} />,
      color: '#E8F5E9',
      link: '/products?sort=popular'
    },
    {
      id: 'deals',
      title: t('products.categories.deals', { defaultValue: 'Fırsat Ürünleri' }),
      icon: <CardGiftcard sx={{ fontSize: 40, color: theme.palette.primary.main }} />,
      color: '#FFF3E0',
      link: '/products?deals=true'
    },
    {
      id: 'new',
      title: t('products.categories.new', { defaultValue: 'Yeni Ürünler' }),
      icon: <Notifications sx={{ fontSize: 40, color: theme.palette.primary.main }} />,
      color: '#E1F5FE',
      link: '/products?new=true'
    }
  ];

  if (loading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '50vh' }}>
        <CircularProgress />
      </Box>
    );
  }

  return (
    <Box component="main">
      {/* Arama Bölümü */}
      <Box sx={{ bgcolor: '#f5f5f5', py: 3 }}>
        <Container maxWidth="lg">
          <TextField
            fullWidth
            placeholder={t('products.search', { defaultValue: 'Ürün, kategori veya marka ara...' })}
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            InputProps={{
              startAdornment: (
                <InputAdornment position="start">
                  <Search />
                </InputAdornment>
              ),
              sx: {
                bgcolor: 'white',
                borderRadius: 2,
                '& .MuiOutlinedInput-notchedOutline': {
                  borderColor: 'rgba(0,0,0,0.1)'
                }
              }
            }}
          />
        </Container>
      </Box>

      {/* Slider */}
      <Container maxWidth="lg" sx={{ mt: 4 }}>
        <ProductSlider />
      </Container>

      {/* Kategori İkonları */}
      <Container maxWidth="lg" sx={{ mt: 4, mb: 4 }}>
        <Grid container spacing={2} justifyContent="center">
          {categoryIcons.map((category) => (
            <Grid item key={category.id} xs={6} sm={3} md={3}>
              <MotionPaper
                whileHover={{ 
                  y: -5, 
                  boxShadow: '0 8px 16px rgba(0,0,0,0.1)' 
                }}
                sx={{
                  p: 2,
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  justifyContent: 'center',
                  height: '100%',
                  cursor: 'pointer',
                  bgcolor: category.color,
                  borderRadius: 4,
                  textAlign: 'center',
                }}
                onClick={() => navigate(category.link)}
              >
                <Avatar
                  sx={{
                    bgcolor: 'white',
                    width: 60,
                    height: 60,
                    mb: 1,
                    boxShadow: 1,
                  }}
                >
                  {category.icon}
                </Avatar>
                <Typography variant="body2" sx={{ fontWeight: 500, mt: 1 }}>
                  {category.title}
                </Typography>
              </MotionPaper>
            </Grid>
          ))}
        </Grid>
      </Container>

      {/* Sepete en çok eklenenler */}
      <Box sx={{ bgcolor: '#f5f5f5', py: 4, mb: 4 }}>
        <Container maxWidth="lg">
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
            <Typography variant="h5" sx={{ fontWeight: 600, color: theme.palette.primary.main }}>
              {t('products.sections.mostAdded', { defaultValue: 'Sepete en çok eklenenler' })}
            </Typography>
            <Button
              endIcon={<ArrowForward />}
              onClick={() => navigate('/products?sort=popular')}
              sx={{ color: theme.palette.primary.main }}
            >
              {t('products.sections.viewAll', { defaultValue: 'Tümünü Gör' })}
            </Button>
          </Box>
          
          <Grid container spacing={2}>
            {popularProducts.map((product) => (
              <Grid item xs={6} sm={4} md={3} lg={3} key={product._id}>
                <MotionPaper
                  whileHover={{ 
                    y: -5, 
                    boxShadow: '0 8px 16px rgba(0,0,0,0.1)' 
                  }}
                  sx={{
                    p: 2,
                    height: '100%',
                    display: 'flex',
                    flexDirection: 'column',
                    cursor: 'pointer',
                    borderRadius: 2,
                  }}
                  onClick={() => navigate(`/products/${product._id}`)}
                >
                  <Box sx={{ position: 'relative', mb: 2 }}>
                    <img 
                      src={product.image} 
                      alt={product.name}
                      style={{ width: '100%', height: '180px', objectFit: 'contain' }}
                    />
                    <IconButton
                      size="small"
                      sx={{ 
                        position: 'absolute', 
                        top: 5, 
                        right: 5,
                        bgcolor: 'white',
                        '&:hover': { bgcolor: 'rgba(255,255,255,0.9)' }
                      }}
                      onClick={(e) => {
                        e.stopPropagation();
                        handleAddToCart(product._id);
                      }}
                    >
                      <ShoppingCart fontSize="small" />
                    </IconButton>
                  </Box>
                  <Box sx={{ flexGrow: 1 }}>
                    <Typography
                      variant="body2"
                      sx={{
                        fontWeight: 500,
                        mb: 1,
                        overflow: 'hidden',
                        textOverflow: 'ellipsis',
                        display: '-webkit-box',
                        WebkitLineClamp: 2,
                        WebkitBoxOrient: 'vertical',
                        height: '40px'
                      }}
                    >
                      {product.name}
                    </Typography>
                    <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
                      <Rating value={product.rating} precision={0.5} readOnly size="small" />
                      <Typography variant="caption" color="text.secondary" sx={{ ml: 0.5 }}>
                        ({product.reviewCount})
                      </Typography>
                    </Box>
                    <Typography variant="h6" color="primary" sx={{ fontWeight: 600 }}>
                      {formatPriceSync(product.price)}
                    </Typography>
                  </Box>
                </MotionPaper>
              </Grid>
            ))}
          </Grid>
        </Container>
      </Box>

      {/* En çok öne çıkanlar */}
      <Container maxWidth="lg" sx={{ mb: 4 }}>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
          <Typography variant="h5" sx={{ fontWeight: 600, color: theme.palette.primary.main }}>
            {t('products.sections.trending', { defaultValue: 'En çok öne çıkanlar' })}
          </Typography>
          <Button
            endIcon={<ArrowForward />}
            onClick={() => navigate('/products?sort=trending')}
            sx={{ color: theme.palette.primary.main }}
          >
            {t('products.sections.viewAll', { defaultValue: 'Tümünü Gör' })}
          </Button>
        </Box>
        
        <Grid container spacing={2}>
          {featuredProducts.map((product) => (
            <Grid item xs={6} sm={4} md={3} lg={3} key={product._id}>
              <MotionPaper
                whileHover={{ 
                  y: -5, 
                  boxShadow: '0 8px 16px rgba(0,0,0,0.1)' 
                }}
                sx={{
                  p: 2,
                  height: '100%',
                  display: 'flex',
                  flexDirection: 'column',
                  cursor: 'pointer',
                  borderRadius: 2,
                }}
                onClick={() => navigate(`/products/${product._id}`)}
              >
                <Box sx={{ position: 'relative', mb: 2 }}>
                  <img 
                    src={product.image} 
                    alt={product.name}
                    style={{ width: '100%', height: '180px', objectFit: 'contain' }}
                  />
                  <IconButton
                    size="small"
                    sx={{ 
                      position: 'absolute', 
                      top: 5, 
                      right: 5,
                      bgcolor: 'white',
                      '&:hover': { bgcolor: 'rgba(255,255,255,0.9)' }
                    }}
                    onClick={(e) => {
                      e.stopPropagation();
                      handleAddToCart(product._id);
                    }}
                  >
                    <ShoppingCart fontSize="small" />
                  </IconButton>
                </Box>
                <Box sx={{ flexGrow: 1 }}>
                  <Typography
                    variant="body2"
                    sx={{
                      fontWeight: 500,
                      mb: 1,
                      overflow: 'hidden',
                      textOverflow: 'ellipsis',
                      display: '-webkit-box',
                      WebkitLineClamp: 2,
                      WebkitBoxOrient: 'vertical',
                      height: '40px'
                    }}
                  >
                    {product.name}
                  </Typography>
                  <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
                    <Rating value={product.rating} precision={0.5} readOnly size="small" />
                    <Typography variant="caption" color="text.secondary" sx={{ ml: 0.5 }}>
                      ({product.reviewCount})
                    </Typography>
                  </Box>
                  <Typography variant="h6" color="primary" sx={{ fontWeight: 600 }}>
                    {formatPriceSync(product.price)}
                  </Typography>
                </Box>
              </MotionPaper>
            </Grid>
          ))}
        </Grid>
      </Container>

      {/* Yeni Ürünler */}
      <Box sx={{ bgcolor: '#FFF0F0', py: 4, mb: 4 }}>
        <Container maxWidth="lg">
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
            <Typography variant="h5" sx={{ fontWeight: 600, color: theme.palette.primary.main }}>
              {t('products.sections.new', { defaultValue: 'Yeni Ürünler' })}
            </Typography>
            <Button
              endIcon={<ArrowForward />}
              onClick={() => navigate('/products?new=true')}
              sx={{ color: theme.palette.primary.main }}
            >
              {t('products.sections.viewAll', { defaultValue: 'Tümünü Gör' })}
            </Button>
          </Box>
          
          <Grid container spacing={2}>
            {newProducts.map((product) => (
              <Grid item xs={6} sm={4} md={3} lg={3} key={product._id}>
                <MotionPaper
                  whileHover={{ 
                    y: -5, 
                    boxShadow: '0 8px 16px rgba(0,0,0,0.1)' 
                  }}
                  sx={{
                    p: 2,
                    height: '100%',
                    display: 'flex',
                    flexDirection: 'column',
                    cursor: 'pointer',
                    borderRadius: 2,
                  }}
                  onClick={() => navigate(`/products/${product._id}`)}
                >
                  <Box sx={{ position: 'relative', mb: 2 }}>
                    <img 
                      src={product.image} 
                      alt={product.name}
                      style={{ width: '100%', height: '180px', objectFit: 'contain' }}
                    />
                    <IconButton
                      size="small"
                      sx={{ 
                        position: 'absolute', 
                        top: 5, 
                        right: 5,
                        bgcolor: 'white',
                        '&:hover': { bgcolor: 'rgba(255,255,255,0.9)' }
                      }}
                      onClick={(e) => {
                        e.stopPropagation();
                        handleAddToCart(product._id);
                      }}
                    >
                      <ShoppingCart fontSize="small" />
                    </IconButton>
                  </Box>
                  <Box sx={{ flexGrow: 1 }}>
                    <Typography
                      variant="body2"
                      sx={{
                        fontWeight: 500,
                        mb: 1,
                        overflow: 'hidden',
                        textOverflow: 'ellipsis',
                        display: '-webkit-box',
                        WebkitLineClamp: 2,
                        WebkitBoxOrient: 'vertical',
                        height: '40px'
                      }}
                    >
                      {product.name}
                    </Typography>
                    <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
                      <Rating value={product.rating} precision={0.5} readOnly size="small" />
                      <Typography variant="caption" color="text.secondary" sx={{ ml: 0.5 }}>
                        ({product.reviewCount})
                      </Typography>
                    </Box>
                    <Typography variant="h6" color="primary" sx={{ fontWeight: 600 }}>
                      {formatPriceSync(product.price)}
                    </Typography>
                  </Box>
                </MotionPaper>
              </Grid>
            ))}
          </Grid>
        </Container>
      </Box>
    </Box>
  );
}

export default Products;
