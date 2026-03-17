import {
  Paper,
  Typography,
  Button,
  Box,
  Divider
} from '@mui/material';
import { useTranslation } from 'react-i18next';
import { CartSummary as ICartSummary } from '../../../types/cart';

interface CartSummaryProps {
  summary: ICartSummary;
  onCheckout: () => void;
}

export const CartSummary = ({ summary, onCheckout }: CartSummaryProps) => {
  const { t } = useTranslation();

  return (
    <Paper elevation={3} sx={{ p: 3 }}>
      <Typography variant="h6" gutterBottom>
        {t('cart.orderSummary')}
      </Typography>
      
      <Box sx={{ my: 2 }}>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
          <Typography>{t('cart.subtotal')}</Typography>
          <Typography>{t('products.price', { price: summary.subtotal })}</Typography>
        </Box>
        
        <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
          <Typography>{t('cart.shipping')}</Typography>
          <Typography>
            {summary.shipping === 0
              ? t('cart.freeShipping')
              : t('products.price', { price: summary.shipping })}
          </Typography>
        </Box>
      </Box>

      <Divider sx={{ my: 2 }} />

      <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 3 }}>
        <Typography variant="h6">{t('cart.total')}</Typography>
        <Typography variant="h6" color="primary">
          {t('products.price', { price: summary.total })}
        </Typography>
      </Box>

      <Button
        variant="contained"
        color="primary"
        fullWidth
        size="large"
        onClick={onCheckout}
      >
        {t('cart.checkout')}
      </Button>
    </Paper>
  );
};
