import {
  Box,
  Paper,
  Typography,
  Button,
  Divider,
} from '@mui/material';
import { useTranslation } from 'react-i18next';
import { useCart } from '../../../contexts/CartContext';

export const CartSummary = () => {
  const { t } = useTranslation();
  const { cartItems } = useCart();

  const subtotal = cartItems.reduce(
    (sum, item) => sum + item.price * item.quantity,
    0
  );
  const shipping = subtotal > 500 ? 0 : 29.99;
  const total = subtotal + shipping;

  return (
    <Paper sx={{ p: 3, mt: 4 }}>
      <Typography variant="h6" gutterBottom>
        {t('cart.orderSummary')}
      </Typography>
      
      <Box sx={{ my: 2 }}>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
          <Typography>{t('cart.subtotal')}</Typography>
          <Typography>{t('products.price', { price: subtotal.toFixed(2) })}</Typography>
        </Box>
        
        <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
          <Typography>{t('cart.shipping')}</Typography>
          <Typography>
            {shipping === 0
              ? t('cart.freeShipping')
              : t('products.price', { price: shipping.toFixed(2) })}
          </Typography>
        </Box>
      </Box>

      <Divider sx={{ my: 2 }} />

      <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 3 }}>
        <Typography variant="h6">{t('cart.total')}</Typography>
        <Typography variant="h6">
          {t('products.price', { price: total.toFixed(2) })}
        </Typography>
      </Box>

      <Button
        variant="contained"
        color="primary"
        fullWidth
        size="large"
        disabled={cartItems.length === 0}
      >
        {t('cart.checkout')}
      </Button>
    </Paper>
  );
};
