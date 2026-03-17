import { Box } from '@mui/material';
import { HomeHero } from './components/HomeHero';
import { HomeFeatured } from './components/HomeFeatured';
import { HomeFeatures } from './components/HomeFeatures';

export const Home = () => {
  return (
    <Box>
      <HomeHero />
      <HomeFeatured />
      <HomeFeatures />
    </Box>
  );
};
