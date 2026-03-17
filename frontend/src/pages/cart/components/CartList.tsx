import { useState } from 'react';
import {
  Box,
  Typography,
  List,
  ListItem,
  IconButton,
  Grid,
  Button,
} from '@mui/material';
import { useTranslation } from 'react-i18next';
import DeleteIcon from '@mui/icons-material/Delete';
import { useCart } from '../../../contexts/CartContext';
import { CartItem } from '../../../types/cart';

export const CartList = () => {
  const { t } = useTranslation();
  const { cartItems, removeFromCart, updateQuantity } = useCart();

  return (
    <Box>
      <Typography variant="h4" gutterBottom>
        {t('cart.title')}
      </Typography>

      {cartItems.length === 0 ? (
        <Box sx={{ textAlign: 'center', py: 4 }}>
          <Typography variant="h6" color="text.secondary">
            {t('cart.empty')}
          </Typography>
          <Button
            variant="contained"
            color="primary"
            sx={{ mt: 2 }}
            href="/products"
          >
            {t('cart.continueShopping')}
          </Button>
        </Box>
      ) : (
        <List>
          {cartItems.map((item) => (
            <ListItem
              key={item._id}
              sx={{
                border: '1px solid',
                borderColor: 'divider',
                borderRadius: 1,
                mb: 2,
              }}
            >
              <Grid container spacing={2} alignItems="center">
                <Grid item xs={3}>
                  <img
                    src={item.image}
                    alt={item.name}
                    style={{ width: '100%', maxWidth: '100px' }}
                  />
                </Grid>
                <Grid item xs={4}>
                  <Typography variant="h6">{item.name}</Typography>
                  <Typography color="text.secondary">
                    {t('products.price', { price: item.price })}
                  </Typography>
                </Grid>
                <Grid item xs={3}>
                  <Box sx={{ display: 'flex', alignItems: 'center' }}>
                    <IconButton
                      size="small"
                      onClick={() => updateQuantity(item._id, item.quantity - 1)}
                      disabled={item.quantity <= 1}
                    >
                      -
                    </IconButton>
                    <Typography sx={{ mx: 2 }}>{item.quantity}</Typography>
                    <IconButton
                      size="small"
                      onClick={() => updateQuantity(item._id, item.quantity + 1)}
                    >
                      +
                    </IconButton>
                  </Box>
                </Grid>
                <Grid item xs={2}>
                  <IconButton
                    color="error"
                    onClick={() => removeFromCart(item._id)}
                  >
                    <DeleteIcon />
                  </IconButton>
                </Grid>
              </Grid>
            </ListItem>
          ))}
        </List>
      )}
    </Box>
  );
};
