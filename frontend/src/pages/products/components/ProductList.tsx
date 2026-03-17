import { useState, useEffect } from 'react';
import { Grid, Typography, Box, Skeleton, Paper, Chip } from '@mui/material';
import { useTranslation } from 'react-i18next';
import { ProductCard } from '../../../components/common/ProductCard';
import { useProducts } from '../../../hooks/useProducts';

export const ProductList = () => {
  const { t } = useTranslation();
  const { filteredProducts, loading, selectedCategory, sortBy } = useProducts();

  const renderSkeletons = () => (
    <Grid container spacing={2}>
      {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12].map((item) => (
        <Grid item xs={6} sm={4} md={3} key={item}>
          <Skeleton variant="rectangular" height={200} sx={{ borderRadius: 2 }} />
          <Skeleton variant="text" sx={{ mt: 1 }} />
          <Skeleton variant="text" width="60%" />
          <Skeleton variant="text" width="40%" />
        </Grid>
      ))}
    </Grid>
  );

  const renderActiveFilters = () => {
    const filters = [];
    
    if (selectedCategory) {
      filters.push(
        <Chip
          key="category"
          label={selectedCategory}
          onDelete={() => {}}
          sx={{ mr: 1 }}
        />
      );
    }

    if (sortBy) {
      const sortLabel = {
        price_asc: t('products.sortPriceLowToHigh'),
        price_desc: t('products.sortPriceHighToLow'),
        name_asc: t('products.sortNameAZ'),
        name_desc: t('products.sortNameZA'),
      }[sortBy];

      filters.push(
        <Chip
          key="sort"
          label={sortLabel}
          onDelete={() => {}}
          sx={{ mr: 1 }}
        />
      );
    }

    return filters.length > 0 ? (
      <Box sx={{ mb: 2 }}>
        <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>
          {t('products.activeFilters')}:
        </Typography>
        {filters}
      </Box>
    ) : null;
  };

  if (loading) {
    return (
      <Paper sx={{ p: 2, borderRadius: 2 }}>
        {renderSkeletons()}
      </Paper>
    );
  }

  if (filteredProducts.length === 0) {
    return (
      <Paper sx={{ p: 4, borderRadius: 2, textAlign: 'center' }}>
        <Typography variant="h6" color="text.secondary">
          {t('products.noProducts')}
        </Typography>
      </Paper>
    );
  }

  return (
    <Paper sx={{ p: 2, borderRadius: 2 }}>
      {renderActiveFilters()}
      <Grid container spacing={2}>
        {filteredProducts.map((product) => (
          <Grid item xs={6} sm={4} md={3} key={product._id}>
            <ProductCard product={product} />
          </Grid>
        ))}
      </Grid>
    </Paper>
  );
};
