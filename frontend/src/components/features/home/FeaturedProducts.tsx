import { useState, useEffect } from 'react';
import {
  Container,
  Typography,
  Card,
  CardContent,
  CardMedia,
  Button,
  Box,
  Rating,
  Chip,
  useTheme,
  CardActions,
  IconButton,
  Tooltip,
} from '@mui/material';
import Grid from '@mui/material/Unstable_Grid2';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { motion } from 'framer-motion';
import { ShoppingCart } from '@mui/icons-material';
import { productService, Product } from '../../../services/productService';
import { useCart } from '../../../contexts/CartContext';
import { useAuth } from '../../../contexts/AuthContext';
import { useCurrency } from '../../../contexts/CurrencyContext';

const MotionCard = motion(Card);
const MotionTypography = motion(Typography);

export const FeaturedProducts = () => {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const theme = useTheme();
  const { addToCart } = useCart();
  const { isAuthenticated } = useAuth();
  const { formatPriceSync } = useCurrency();
  
  const [products, setProducts] = useState<Product[]>([]);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchFeaturedProducts = async () => {
      try {
        const data = await productService.getFeaturedProducts();
        setProducts(data);
      } catch (err) {
        console.error('Error fetching featured products:', err);
        setError(t('products.loadError'));
      }
    };

    fetchFeaturedProducts();
  }, [t]);

  const handleAddToCart = async (product: Product) => {
    try {
      await addToCart(product._id);
      // Başarılı bildirim göster
    } catch (err) {
      // Hata bildirim göster
    }
  };

  if (error) {
    return null;
  }

  return (
    <Box component="section" sx={{ py: 8, bgcolor: 'background.default' }}>
      <Container maxWidth="xl">
        <MotionTypography
          variant="h3"
          align="center"
          gutterBottom
          sx={{
            fontWeight: 700,
            mb: 6,
            background: `-webkit-linear-gradient(45deg, ${theme.palette.primary.main}, ${theme.palette.secondary.main})`,
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent',
          }}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
        >
          {t('home.featured.title')}
        </MotionTypography>

        <MotionTypography
          variant="h6"
          align="center"
          color="text.secondary"
          paragraph
          sx={{ mb: 8 }}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.2 }}
        >
          {t('home.featured.subtitle')}
        </MotionTypography>

        <Grid container spacing={4} disableEqualOverflow>
          {products.map((product, index) => (
            <Grid xs={12} sm={6} md={3} key={product._id}>
              <MotionCard
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: index * 0.1 }}
                sx={{
                  height: '100%',
                  display: 'flex',
                  flexDirection: 'column',
                  '&:hover': {
                    boxShadow: theme.shadows[8],
                  },
                }}
                whileHover={{
                  y: -8,
                  transition: { duration: 0.2 }
                }}
              >
                <CardMedia
                  component="img"
                  height="200"
                  image={product.image}
                  alt={product.name}
                  sx={{ objectFit: 'contain', p: 2 }}
                />
                <CardContent sx={{ flexGrow: 1 }}>
                  <Typography
                    gutterBottom
                    variant="h6"
                    component="h2"
                    sx={{
                      overflow: 'hidden',
                      textOverflow: 'ellipsis',
                      display: '-webkit-box',
                      WebkitLineClamp: 2,
                      WebkitBoxOrient: 'vertical',
                      minHeight: '3.6em',
                    }}
                  >
                    {product.name}
                  </Typography>
                  <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
                    <Rating value={product.rating} precision={0.5} readOnly size="small" />
                    <Typography variant="body2" color="text.secondary" sx={{ ml: 1 }}>
                      ({product.reviewCount || 0})
                    </Typography>
                  </Box>
                  <Box sx={{ mt: 2, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <Typography variant="h6" color="primary">
                      {formatPriceSync(product.price)}
                    </Typography>
                    <Chip
                      label={product.stock > 0 ? t('products.inStock') : t('products.outOfStock')}
                      color={product.stock > 0 ? 'success' : 'error'}
                      size="small"
                    />
                  </Box>
                </CardContent>
                <CardActions sx={{ justifyContent: 'space-between', p: 2 }}>
                  <Button
                    size="small"
                    onClick={() => navigate(`/products/${product._id}`)}
                    sx={{ textTransform: 'none' }}
                  >
                    {t('products.details')}
                  </Button>
                  {isAuthenticated && (
                    <Tooltip title={product.stock > 0 ? t('products.addToCart') : t('products.outOfStock')}>
                      <span>
                        <IconButton
                          color="primary"
                          onClick={() => handleAddToCart(product)}
                          disabled={product.stock === 0}
                        >
                          <ShoppingCart />
                        </IconButton>
                      </span>
                    </Tooltip>
                  )}
                </CardActions>
              </MotionCard>
            </Grid>
          ))}
        </Grid>

        <Box
          sx={{
            display: 'flex',
            justifyContent: 'center',
            mt: 6
          }}
        >
          <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
            <Button
              variant="outlined"
              size="large"
              onClick={() => navigate('/products')}
              sx={{
                borderWidth: 2,
                '&:hover': {
                  borderWidth: 2
                }
              }}
            >
              {t('home.featured.viewall')}
            </Button>
          </motion.div>
        </Box>
      </Container>
    </Box>
  );
}; 