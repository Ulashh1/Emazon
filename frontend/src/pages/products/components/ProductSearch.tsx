import { TextField, InputAdornment } from '@mui/material';
import SearchIcon from '@mui/icons-material/Search';
import { useTranslation } from 'react-i18next';
import { useProducts } from '../../../hooks/useProducts';

export const ProductSearch = () => {
  const { t } = useTranslation();
  const { searchQuery, setSearchQuery } = useProducts();

  return (
    <TextField
      fullWidth
      variant="outlined"
      placeholder={t('products.search')}
      value={searchQuery}
      onChange={(e) => setSearchQuery(e.target.value)}
      sx={{ mb: 3 }}
      InputProps={{
        startAdornment: (
          <InputAdornment position="start">
            <SearchIcon />
          </InputAdornment>
        ),
      }}
    />
  );
};
