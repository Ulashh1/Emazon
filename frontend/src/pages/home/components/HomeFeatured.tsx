import React, { useState, useEffect } from 'react';
import { Box, Button, Container, Typography, Grid, Card, CardMedia, CardContent, CardActions, Rating } from '@mui/material';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import ShoppingCartIcon from '@mui/icons-material/ShoppingCart';
import { useCurrency } from '../../../contexts/CurrencyContext';

const MotionBox = motion(Box);
const MotionCard = motion(Card);

// Mock data for featured products
const featuredProducts = [
  {
    id: 1,
    name: 'Wireless Headphones',
    price: 199.99,
    rating: 4.5,
    image: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=500&q=80',
  },
  {
    id: 2,
    name: 'Smart Watch',
    price: 299.99,
    rating: 4.8,
    image: 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=500&q=80',
  },
  {
    id: 3,
    name: 'Laptop Pro',
    price: 1299.99,
    rating: 4.9,
    image: 'https://images.unsplash.com/photo-1496181133206-80ce9b88a853?w=500&q=80',
  },
  {
    id: 4,
    name: 'Smartphone X',
    price: 899.99,
    rating: 4.7,
    image: 'https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?w=500&q=80',
  }
];

export const HomeFeatured = () => {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { formatPriceSync } = useCurrency();

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.2,
      },
    },
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: {
      opacity: 1,
      y: 0,
      transition: {
        duration: 0.5,
      },
    },
  };

  return (
    <MotionBox
      component="section"
      initial="hidden"
      animate="visible"
      variants={containerVariants}
      sx={{
        bgcolor: 'rgb(245, 246, 255)',
        py: { xs: 8, md: 12 },
      }}
    >
      <Container maxWidth="lg">
        <Box sx={{ textAlign: 'center', mb: 8 }}>
          <motion.div variants={itemVariants}>
            <Typography
              variant="h2"
              component="h2"
              sx={{
                fontWeight: 700,
                fontSize: { xs: '2rem', md: '2.5rem' },
                color: 'rgb(45, 51, 107)',
                mb: 2,
              }}
            >
              {t('home.featured.title')}
            </Typography>
          </motion.div>
          
          <motion.div variants={itemVariants}>
            <Typography
              variant="h5"
              component="p"
              sx={{
                color: 'rgb(102, 112, 133)',
                fontSize: { xs: '1rem', md: '1.2rem' },
                mb: 4,
              }}
            >
              {t('home.featured.subtitle')}
            </Typography>
          </motion.div>
        </Box>

        <Grid container spacing={4} sx={{ mb: 6 }}>
          {featuredProducts.map((product) => (
            <Grid item xs={12} sm={6} md={3} key={product.id}>
              <MotionCard
                variants={itemVariants}
                whileHover={{ 
                  scale: 1.05,
                  boxShadow: '0 8px 40px rgba(0,0,0,0.1)',
                }}
                sx={{ 
                  height: '100%',
                  display: 'flex',
                  flexDirection: 'column',
                  borderRadius: 2,
                  overflow: 'hidden',
                  cursor: 'pointer',
                }}
                onClick={() => navigate(`/products/${product.id}`)}
              >
                <CardMedia
                  component="img"
                  height="200"
                  image={product.image}
                  alt={product.name}
                  sx={{ objectFit: 'cover' }}
                />
                <CardContent sx={{ flexGrow: 1 }}>
                  <Typography gutterBottom variant="h6" component="h3">
                    {product.name}
                  </Typography>
                  <Typography variant="h6" color="primary" sx={{ mb: 1 }}>
                    {formatPriceSync(product.price)}
                  </Typography>
                  <Rating value={product.rating} precision={0.5} readOnly />
                </CardContent>
                <CardActions sx={{ p: 2, pt: 0 }}>
                  <Button
                    fullWidth
                    variant="contained"
                    startIcon={<ShoppingCartIcon />}
                    onClick={(e) => {
                      e.stopPropagation();
                      // Add to cart logic here
                    }}
                    sx={{
                      bgcolor: 'rgb(45, 51, 107)',
                      '&:hover': {
                        bgcolor: 'rgb(60, 67, 135)',
                      },
                    }}
                  >
                    {t('products.addToCart')}
                  </Button>
                </CardActions>
              </MotionCard>
            </Grid>
          ))}
        </Grid>

        <Box sx={{ textAlign: 'center' }}>
          <motion.div variants={itemVariants}>
            <Button
              variant="outlined"
              size="large"
              onClick={() => navigate('/products')}
              sx={{
                color: 'rgb(45, 51, 107)',
                borderColor: 'rgb(45, 51, 107)',
                px: 4,
                py: 1.5,
                fontSize: '1.1rem',
                '&:hover': {
                  borderColor: 'rgb(45, 51, 107)',
                  backgroundColor: 'rgba(45, 51, 107, 0.1)',
                },
              }}
            >
              {t('home.featured.viewall')}
            </Button>
          </motion.div>
        </Box>
      </Container>
    </MotionBox>
  );
};
