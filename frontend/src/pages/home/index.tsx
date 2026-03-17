import React from 'react';
import { Box, Container } from '@mui/material';
import { HomeHero } from './components/HomeHero';
import { HomeFeatures } from './components/HomeFeatures';
import { FeaturedProducts } from './components/FeaturedProducts';

const HomePage = () => {
  return (
    <Box component="main">
      <HomeHero />
      <HomeFeatures />
      <FeaturedProducts />
    </Box>
  );
};

export default HomePage;
