import { useState, useEffect } from 'react';
import {
  Card,
  CardContent,
  CardMedia,
  Typography,
  Button,
  CardActions,
  Box,
  IconButton,
  Snackbar,
  Alert,
  Chip,
  Rating,
  Skeleton
} from '@mui/material';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router-dom';
import { ShoppingCart, Favorite, FavoriteBorder } from '@mui/icons-material';
import { motion } from 'framer-motion';
import { Product } from '../../types/product';
import { useCart } from '../../contexts/CartContext';
import { useAuth } from '../../contexts/AuthContext';
import { useCurrency } from '../../contexts/CurrencyContext';
import { calculateDiscountPercentage } from '../../utils/formatCurrency';

const MotionCard = motion(Card);

interface ProductCardProps {
  product: Product;
}

export const ProductCard = ({ product }: ProductCardProps) => {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { addToCart } = useCart();
  const { isAuthenticated } = useAuth();
  const { formatPrice, formatPriceSync, isLoading: currencyLoading } = useCurrency();
  const [loading, setLoading] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);
  const [error, setError] = useState('');
  const [isFavorite, setIsFavorite] = useState(false);
  const [formattedPrice, setFormattedPrice] = useState('');
  const [formattedOriginalPrice, setFormattedOriginalPrice] = useState('');

  // Fiyatları formatla
  useEffect(() => {
    const updatePrices = async () => {
      try {
        const price = await formatPrice(product.price);
        setFormattedPrice(price);
        
        if (product.originalPrice) {
          const orgPrice = await formatPrice(product.originalPrice);
          setFormattedOriginalPrice(orgPrice);
        }
      } catch (error) {
        console.error('Fiyat formatlanırken hata:', error);
        // Hata durumunda yedek olarak eş zamanlı formatlamayı kullan
        setFormattedPrice(formatPriceSync(product.price));
        if (product.originalPrice) {
          setFormattedOriginalPrice(formatPriceSync(product.originalPrice));
        }
      }
    };
    
    updatePrices();
  }, [product, formatPrice, formatPriceSync]);

  const handleAddToCart = async () => {
    if (!isAuthenticated) {
      navigate('/login');
      return;
    }

    try {
      setLoading(true);
      await addToCart(product._id);
      setShowSuccess(true);
    } catch (err) {
      setError(t('common.error'));
    } finally {
      setLoading(false);
    }
  };

  const discount = calculateDiscountPercentage(product.price, product.originalPrice);

  return (
    <>
      <MotionCard
        whileHover={{ y: -5 }}
        sx={{
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          position: 'relative',
          borderRadius: 2,
          overflow: 'hidden',
          '&:hover': {
            '& .product-actions': {
              transform: 'translateY(0)',
              opacity: 1,
            },
          },
        }}
      >
        <Box sx={{ position: 'relative' }}>
          <CardMedia
            component="img"
            height="200"
            image={product.image}
            alt={product.name}
            sx={{ objectFit: 'contain', p: 2 }}
            onClick={() => navigate(`/products/${product._id}`)}
          />
          {discount > 0 && (
            <Chip
              label={`${discount}% ${t('products.discount')}`}
              color="error"
              size="small"
              sx={{
                position: 'absolute',
                top: 8,
                left: 8,
                fontWeight: 'bold',
              }}
            />
          )}
          <IconButton
            sx={{
              position: 'absolute',
              top: 8,
              right: 8,
              bgcolor: 'background.paper',
              '&:hover': { bgcolor: 'background.paper' },
            }}
            onClick={() => setIsFavorite(!isFavorite)}
          >
            {isFavorite ? <Favorite color="error" /> : <FavoriteBorder />}
          </IconButton>
        </Box>

        <CardContent sx={{ flexGrow: 1, p: 1.5 }}>
          <Typography
            variant="body2"
            color="text.secondary"
            sx={{
              mb: 0.5,
              display: '-webkit-box',
              WebkitLineClamp: 1,
              WebkitBoxOrient: 'vertical',
              overflow: 'hidden',
            }}
          >
            {product.brand}
          </Typography>
          <Typography
            variant="subtitle1"
            sx={{
              fontWeight: 500,
              mb: 1,
              display: '-webkit-box',
              WebkitLineClamp: 2,
              WebkitBoxOrient: 'vertical',
              overflow: 'hidden',
              minHeight: '48px',
              cursor: 'pointer',
            }}
            onClick={() => navigate(`/products/${product._id}`)}
          >
            {product.name}
          </Typography>
          <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
            <Rating value={product.rating || 0} readOnly size="small" />
            <Typography variant="body2" color="text.secondary" sx={{ ml: 0.5 }}>
              ({product.reviewCount || 0})
            </Typography>
          </Box>
          <Box sx={{ display: 'flex', alignItems: 'baseline', gap: 1 }}>
            <Typography variant="h6" color="primary" sx={{ fontWeight: 600 }}>
              {currencyLoading ? (
                <Skeleton width={80} height={28} />
              ) : (
                formattedPrice
              )}
            </Typography>
            {discount > 0 && (
              <Typography
                variant="body2"
                color="text.secondary"
                sx={{ textDecoration: 'line-through' }}
              >
                {currencyLoading ? (
                  <Skeleton width={60} height={20} />
                ) : (
                  formattedOriginalPrice
                )}
              </Typography>
            )}
          </Box>
        </CardContent>

        <CardActions
          className="product-actions"
          sx={{
            p: 1.5,
            pt: 0,
            gap: 1,
            transform: 'translateY(100%)',
            opacity: 0,
            transition: 'all 0.3s ease',
          }}
        >
          <Button
            variant="contained"
            fullWidth
            startIcon={<ShoppingCart />}
            onClick={handleAddToCart}
            disabled={loading}
          >
            {t('products.addToCart')}
          </Button>
        </CardActions>
      </MotionCard>

      <Snackbar
        open={showSuccess}
        autoHideDuration={3000}
        onClose={() => setShowSuccess(false)}
      >
        <Alert severity="success" sx={{ width: '100%' }}>
          {t('products.addedToCart')}
        </Alert>
      </Snackbar>

      <Snackbar
        open={!!error}
        autoHideDuration={3000}
        onClose={() => setError('')}
      >
        <Alert severity="error" sx={{ width: '100%' }}>
          {error}
        </Alert>
      </Snackbar>
    </>
  );
};
