import {
  Card,
  CardContent,
  Typography,
  IconButton,
  Box,
  CardMedia,
} from '@mui/material';
import {
  Add as AddIcon,
  Remove as RemoveIcon,
  Delete as DeleteIcon
} from '@mui/icons-material';
import { useTranslation } from 'react-i18next';
import { CartItem as ICartItem } from '../../../types/cart';

interface CartItemProps {
  item: ICartItem;
  onUpdateQuantity: (id: string, change: number) => void;
  onRemove: (id: string) => void;
}

export const CartItem = ({ item, onUpdateQuantity, onRemove }: CartItemProps) => {
  const { t } = useTranslation();

  return (
    <Card sx={{ mb: 2 }}>
      <CardContent>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
          <CardMedia
            component="img"
            sx={{ width: 100, height: 100, objectFit: 'cover' }}
            image={item.image}
            alt={item.name}
          />
          <Box sx={{ flexGrow: 1 }}>
            <Typography variant="h6" gutterBottom>
              {item.name}
            </Typography>
            <Typography variant="body1" color="primary">
              {t('products.price', { price: item.price })}
            </Typography>
          </Box>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            <IconButton
              size="small"
              onClick={() => onUpdateQuantity(item.id, -1)}
              disabled={item.quantity <= 1}
            >
              <RemoveIcon />
            </IconButton>
            <Typography>{item.quantity}</Typography>
            <IconButton
              size="small"
              onClick={() => onUpdateQuantity(item.id, 1)}
            >
              <AddIcon />
            </IconButton>
            <IconButton
              color="error"
              onClick={() => onRemove(item.id)}
              sx={{ ml: 2 }}
            >
              <DeleteIcon />
            </IconButton>
          </Box>
        </Box>
      </CardContent>
    </Card>
  );
};
