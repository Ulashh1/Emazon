import {
  Typography,
  Button,
  Box
} from '@mui/material';
import { ShoppingCart } from '@mui/icons-material';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router-dom';

export const EmptyCart = () => {
  const { t } = useTranslation();
  const navigate = useNavigate();

  return (
    <Box
      sx={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        gap: 3,
        py: 8
      }}
    >
      <ShoppingCart sx={{ fontSize: 60, color: 'text.secondary' }} />
      <Typography variant="h5" color="text.secondary">
        {t('cart.empty')}
      </Typography>
      <Button
        variant="contained"
        color="primary"
        onClick={() => navigate('/products')}
      >
        {t('cart.continueShopping')}
      </Button>
    </Box>
  );
};
