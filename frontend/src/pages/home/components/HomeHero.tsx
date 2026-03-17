import { Box, Button, Container, Typography } from '@mui/material';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import ShoppingCartIcon from '@mui/icons-material/ShoppingCart';

const MotionBox = motion(Box);
const MotionTypography = motion(Typography);
const MotionButton = motion(Button);

export const HomeHero = () => {
  const { t } = useTranslation();
  const navigate = useNavigate();

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.3,
      },
    },
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: {
      opacity: 1,
      y: 0,
      transition: {
        duration: 0.6,
        ease: "easeOut",
      },
    },
  };

  const buttonVariants = {
    rest: { scale: 1 },
    hover: { 
      scale: 1.05,
      transition: {
        duration: 0.2,
        ease: "easeInOut",
      },
    },
    tap: { scale: 0.95 },
  };

  const decorativeCircles = Array(5).fill(null).map((_, i) => (
    <MotionBox
      key={i}
      component={motion.div}
      sx={{
        position: 'absolute',
        borderRadius: '50%',
        background: 'rgb(120, 134, 199)',
        opacity: 0.1,
        zIndex: 0,
      }}
      animate={{
        x: [0, 30, 0],
        y: [0, 20, 0],
        scale: [1, 1.1, 1],
      }}
      transition={{
        duration: 8,
        repeat: Infinity,
        delay: i * 1.2,
        ease: "easeInOut",
      }}
      style={{
        width: `${(i + 2) * 50}px`,
        height: `${(i + 2) * 50}px`,
        left: `${(i * 15) + 5}%`,
        top: `${((i * 20) + 10) % 80}%`,
      }}
    />
  ));

  return (
    <MotionBox
      initial="hidden"
      animate="visible"
      variants={containerVariants}
      sx={{
        bgcolor: 'rgb(169, 181, 223)',
        color: 'white',
        minHeight: '100vh',
        position: 'relative',
        overflow: 'hidden',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
      }}
    >
      {decorativeCircles}
      
      <Container 
        maxWidth="lg"
        sx={{
          position: 'relative',
          zIndex: 2,
          textAlign: 'center',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          height: '100%',
          py: { xs: 8, md: 12 },
        }}
      >
        <MotionTypography 
          variant="h1" 
          component="h1"
          variants={itemVariants}
          sx={{
            fontWeight: 800,
            fontSize: { xs: '2.5rem', sm: '3.5rem', md: '4.5rem' },
            mb: 3,
            color: 'rgb(45, 51, 107)',
            textTransform: 'uppercase',
            letterSpacing: '0.1em',
            textShadow: '2px 2px 4px rgba(0,0,0,0.1)',
            textAlign: 'center',
            width: '100%',
          }}
        >
          {t('home.hero.title')}
        </MotionTypography>

        <MotionTypography 
          variant="h5"
          variants={itemVariants}
          sx={{
            mb: 6,
            maxWidth: '800px',
            mx: 'auto',
            color: 'rgb(45, 51, 107)',
            fontSize: { xs: '1.2rem', sm: '1.4rem', md: '1.6rem' },
            lineHeight: 1.6,
            textAlign: 'center',
            width: '100%',
          }}
        >
          {t('home.hero.subtitle')}
        </MotionTypography>

        <MotionButton
          component={motion.button}
          variants={buttonVariants}
          whileHover="hover"
          whileTap="tap"
          variant="contained"
          size="large"
          onClick={() => navigate('/products')}
          sx={{
            bgcolor: 'rgb(45, 51, 107)',
            color: 'white',
            py: 2,
            px: 6,
            fontSize: '1.2rem',
            borderRadius: 3,
            boxShadow: '0 4px 14px rgba(0,0,0,0.2)',
            '&:hover': {
              bgcolor: 'rgb(120, 134, 199)',
            },
            textAlign: 'center',
          }}
          startIcon={<ShoppingCartIcon />}
        >
          {t('home.hero.cta')}
        </MotionButton>
      </Container>
    </MotionBox>
  );
};
