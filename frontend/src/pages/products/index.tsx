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
import { ProductCard } from '../../components/common/ProductCard';
import { Product } from '../../types/product';
import { productService } from '../../services/productService';
import { useCart } from '../../contexts/CartContext';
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
  ShoppingCart,
  Clear
} from '@mui/icons-material';

const MotionBox = motion(Box);
const MotionPaper = motion(Paper);
const MotionGrid = motion(Grid);

const ProductsPage = () => {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const theme = useTheme();
  const { addToCart } = useCart();
  const [featuredProducts, setFeaturedProducts] = useState<Product[]>([]);
  const [popularProducts, setPopularProducts] = useState<Product[]>([]);
  const [newProducts, setNewProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [categories, setCategories] = useState<string[]>([]);
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [filteredProducts, setFilteredProducts] = useState<Product[]>([]);

  useEffect(() => {
    const fetchProducts = async () => {
      try {
        setLoading(true);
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
        setFilteredProducts(data);
      } catch (error) {
        console.error(t('products.loadError'), error);
        setError(t('products.loadError'));
      } finally {
        setLoading(false);
      }
    };

    fetchProducts();
  }, [t]);

  // Arama işlevi
  useEffect(() => {
    if (searchQuery.trim() === '') {
      // Arama sorgusu boşsa, tüm ürünleri göster
      setFilteredProducts([...popularProducts, ...featuredProducts, ...newProducts]);
    } else {
      // Arama sorgusuna göre ürünleri filtrele
      const allProducts = [...popularProducts, ...featuredProducts, ...newProducts];
      const uniqueProducts = Array.from(new Set(allProducts.map(p => p._id)))
        .map(id => allProducts.find(p => p._id === id))
        .filter(p => p !== undefined) as Product[];
      
      const filtered = uniqueProducts.filter(product => 
        product.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        product.description?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        product.category?.toLowerCase().includes(searchQuery.toLowerCase())
      );
      
      setFilteredProducts(filtered);
    }
  }, [searchQuery, popularProducts, featuredProducts, newProducts]);

  const handleAddToCart = async (product: Product) => {
    try {
      await addToCart(product._id);
      // Başarılı bildirim göster
    } catch (err) {
      // Hata bildirim göster
    }
  };

  // Kategori ikonları
  const categoryIcons = [
    {
      id: 'discounted',
      title: t('products.categories.discounted'),
      icon: <LocalOffer sx={{ fontSize: 40, color: theme.palette.primary.main }} />,
      color: '#E3F2FD',
      link: '/products?discount=true'
    },
    {
      id: 'popular',
      title: t('products.categories.popular'),
      icon: <ShoppingBag sx={{ fontSize: 40, color: theme.palette.primary.main }} />,
      color: '#E8F5E9',
      link: '/products?sort=popular'
    },
    {
      id: 'deals',
      title: t('products.categories.deals'),
      icon: <CardGiftcard sx={{ fontSize: 40, color: theme.palette.primary.main }} />,
      color: '#FFF3E0',
      link: '/products?deals=true'
    },
    {
      id: 'new',
      title: t('products.categories.new'),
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
          <Box sx={{ position: 'relative' }}>
            <TextField
              fullWidth
              placeholder={t('products.search')}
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
            {searchQuery && (
              <IconButton
                sx={{
                  position: 'absolute',
                  right: 8,
                  top: '50%',
                  transform: 'translateY(-50%)'
                }}
                onClick={() => setSearchQuery('')}
                aria-label={t('common.clear')}
              >
                <Clear />
              </IconButton>
            )}
          </Box>
          
          {searchQuery && (
            <Box sx={{ mt: 2 }}>
              <Typography variant="body2" color="text.secondary">
                {t('products.searchResults', { query: searchQuery, count: filteredProducts.length })}
              </Typography>
            </Box>
          )}
        </Container>
      </Box>

      {/* Arama sonuçları */}
      {searchQuery && (
        <Container maxWidth="lg">
          <Box sx={{ mt: 4, mb: 4 }}>
            <Typography variant="h5" sx={{ mb: 3, fontWeight: 600, color: theme.palette.primary.main }}>
              {t('products.searchResultsTitle')}
            </Typography>
            
            {filteredProducts.length > 0 ? (
              <Grid container spacing={2}>
                {filteredProducts.map((product) => (
                  <Grid item xs={6} sm={4} md={3} lg={3} key={product._id}>
                    <ProductCard product={product} />
                  </Grid>
                ))}
              </Grid>
            ) : (
              <Box sx={{ py: 4, textAlign: 'center' }}>
                <Typography variant="h6" color="text.secondary">
                  {t('products.noResults')}
                </Typography>
                <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
                  {t('products.tryDifferentSearch')}
                </Typography>
              </Box>
            )}
          </Box>
        </Container>
      )}

      {/* Eğer arama yapılmıyorsa normal içeriği göster */}
      {!searchQuery && (
        <>
          {/* Kategori İkonları */}
          <Container maxWidth="lg">
            <Box sx={{ mt: 4 }}>
              <Typography variant="h4" sx={{ mb: 3, fontWeight: 600 }}>
                {t('products.categories.title')}
              </Typography>
              <Grid container spacing={2}>
                {categoryIcons.map((category) => (
                  <Grid item xs={6} sm={3} key={category.id}>
                    <MotionPaper
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.98 }}
                      sx={{
                        p: 2,
                        bgcolor: category.color,
                        cursor: 'pointer',
                        height: '100%',
                        display: 'flex',
                        flexDirection: 'column',
                        alignItems: 'center',
                        justifyContent: 'center',
                        textAlign: 'center'
                      }}
                      onClick={() => navigate(category.link)}
                    >
                      {category.icon}
                      <Typography sx={{ mt: 1, fontWeight: 500 }}>
                        {category.title}
                      </Typography>
                    </MotionPaper>
                  </Grid>
                ))}
              </Grid>
            </Box>
          </Container>

          {/* Sepete en çok eklenenler */}
          <Box sx={{ bgcolor: '#f5f5f5', py: 4, mb: 4 }}>
            <Container maxWidth="lg">
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
                <Typography variant="h5" sx={{ fontWeight: 600, color: theme.palette.primary.main }}>
                  {t('products.sections.mostAdded')}
                </Typography>
                <Button
                  endIcon={<ArrowForward />}
                  onClick={() => navigate('/products?sort=popular')}
                  sx={{ color: theme.palette.primary.main }}
                >
                  {t('products.sections.viewAll')}
                </Button>
              </Box>
              
              <Grid container spacing={2}>
                {popularProducts.map((product) => (
                  <Grid item xs={6} sm={4} md={3} lg={3} key={product._id}>
                    <ProductCard product={product} />
                  </Grid>
                ))}
              </Grid>
            </Container>
          </Box>

          {/* En çok öne çıkanlar */}
          <Container maxWidth="lg">
            <Box sx={{ mb: 4 }}>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
                <Typography variant="h5" sx={{ fontWeight: 600, color: theme.palette.primary.main }}>
                  {t('products.sections.trending')}
                </Typography>
                <Button
                  endIcon={<ArrowForward />}
                  onClick={() => navigate('/products?sort=trending')}
                  sx={{ color: theme.palette.primary.main }}
                >
                  {t('products.sections.viewAll')}
                </Button>
              </Box>
              
              <Grid container spacing={2}>
                {featuredProducts.map((product) => (
                  <Grid item xs={6} sm={4} md={3} lg={3} key={product._id}>
                    <ProductCard product={product} />
                  </Grid>
                ))}
              </Grid>
            </Box>
          </Container>

          {/* Yeni Ürünler */}
          <Box sx={{ bgcolor: '#FFF0F0', py: 4, mb: 4 }}>
            <Container maxWidth="lg">
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
                <Typography variant="h5" sx={{ fontWeight: 600, color: theme.palette.primary.main }}>
                  {t('products.sections.new')}
                </Typography>
                <Button
                  endIcon={<ArrowForward />}
                  onClick={() => navigate('/products?new=true')}
                  sx={{ color: theme.palette.primary.main }}
                >
                  {t('products.sections.viewAll')}
                </Button>
              </Box>
              
              <Grid container spacing={2}>
                {newProducts.map((product) => (
                  <Grid item xs={6} sm={4} md={3} lg={3} key={product._id}>
                    <ProductCard product={product} />
                  </Grid>
                ))}
              </Grid>
            </Container>
          </Box>
        </>
      )}
    </Box>
  );
};

export default ProductsPage;
