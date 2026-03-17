import {
  Box,
  Paper,
  Typography,
  Accordion,
  AccordionSummary,
  AccordionDetails,
  Checkbox,
  FormControlLabel,
  Slider,
  Divider,
  Button,
  TextField,
} from '@mui/material';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import { useTranslation } from 'react-i18next';
import { useProducts } from '../../../hooks/useProducts';

export const ProductFilters = () => {
  const { t } = useTranslation();
  const {
    sortBy,
    setSortBy,
    priceRange,
    setPriceRange,
    categories,
    selectedCategory,
    setSelectedCategory,
  } = useProducts();

  const handlePriceChange = (event: Event, newValue: number | number[]) => {
    setPriceRange(newValue as [number, number]);
  };

  return (
    <Paper sx={{ p: 2, borderRadius: 2 }}>
      <Typography variant="h6" sx={{ mb: 2, fontWeight: 600 }}>
        {t('products.filters')}
      </Typography>

      <Accordion defaultExpanded>
        <AccordionSummary expandIcon={<ExpandMoreIcon />}>
          <Typography fontWeight={500}>{t('products.categories')}</Typography>
        </AccordionSummary>
        <AccordionDetails>
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
            <FormControlLabel
              control={
                <Checkbox
                  checked={selectedCategory === ''}
                  onChange={() => setSelectedCategory('')}
                />
              }
              label={t('products.allCategories')}
            />
            {categories.map((category) => (
              <FormControlLabel
                key={category}
                control={
                  <Checkbox
                    checked={selectedCategory === category}
                    onChange={() => setSelectedCategory(category)}
                  />
                }
                label={category}
              />
            ))}
          </Box>
        </AccordionDetails>
      </Accordion>

      <Divider sx={{ my: 2 }} />

      <Accordion defaultExpanded>
        <AccordionSummary expandIcon={<ExpandMoreIcon />}>
          <Typography fontWeight={500}>{t('products.priceRange')}</Typography>
        </AccordionSummary>
        <AccordionDetails>
          <Box sx={{ px: 2 }}>
            <Slider
              value={priceRange}
              onChange={handlePriceChange}
              valueLabelDisplay="auto"
              min={0}
              max={1000}
            />
            <Box sx={{ display: 'flex', gap: 1, mt: 2 }}>
              <TextField
                size="small"
                label={t('products.min')}
                value={priceRange[0]}
                type="number"
                InputProps={{ inputProps: { min: 0 } }}
                onChange={(e) => setPriceRange([Number(e.target.value), priceRange[1]])}
              />
              <TextField
                size="small"
                label={t('products.max')}
                value={priceRange[1]}
                type="number"
                InputProps={{ inputProps: { min: 0 } }}
                onChange={(e) => setPriceRange([priceRange[0], Number(e.target.value)])}
              />
            </Box>
          </Box>
        </AccordionDetails>
      </Accordion>

      <Divider sx={{ my: 2 }} />

      <Accordion defaultExpanded>
        <AccordionSummary expandIcon={<ExpandMoreIcon />}>
          <Typography fontWeight={500}>{t('products.sort')}</Typography>
        </AccordionSummary>
        <AccordionDetails>
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
            <FormControlLabel
              control={
                <Checkbox
                  checked={sortBy === 'price_asc'}
                  onChange={() => setSortBy('price_asc')}
                />
              }
              label={t('products.sortPriceLowToHigh')}
            />
            <FormControlLabel
              control={
                <Checkbox
                  checked={sortBy === 'price_desc'}
                  onChange={() => setSortBy('price_desc')}
                />
              }
              label={t('products.sortPriceHighToLow')}
            />
            <FormControlLabel
              control={
                <Checkbox
                  checked={sortBy === 'name_asc'}
                  onChange={() => setSortBy('name_asc')}
                />
              }
              label={t('products.sortNameAZ')}
            />
            <FormControlLabel
              control={
                <Checkbox
                  checked={sortBy === 'name_desc'}
                  onChange={() => setSortBy('name_desc')}
                />
              }
              label={t('products.sortNameZA')}
            />
          </Box>
        </AccordionDetails>
      </Accordion>

      <Box sx={{ mt: 3, display: 'flex', gap: 1 }}>
        <Button
          variant="contained"
          fullWidth
          onClick={() => {
            setSelectedCategory('');
            setPriceRange([0, 1000]);
            setSortBy('');
          }}
        >
          {t('products.clearFilters')}
        </Button>
      </Box>
    </Paper>
  );
};
