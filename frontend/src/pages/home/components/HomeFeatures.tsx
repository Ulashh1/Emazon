import { Grid, Typography, Box, Container } from '@mui/material';
import { useTranslation } from 'react-i18next';
import { motion } from 'framer-motion';
import LocalShippingIcon from '@mui/icons-material/LocalShipping';
import SecurityIcon from '@mui/icons-material/Security';
import SupportAgentIcon from '@mui/icons-material/SupportAgent';
import PaymentsIcon from '@mui/icons-material/Payments';

const MotionBox = motion(Box);
const MotionGrid = motion(Grid);

const features = [
  {
    id: 'shipping',
    icon: <LocalShippingIcon sx={{ fontSize: 40 }} />,
    titleKey: 'home.features.shipping.title',
    descriptionKey: 'home.features.shipping.description',
  },
  {
    id: 'security',
    icon: <SecurityIcon sx={{ fontSize: 40 }} />,
    titleKey: 'home.features.security.title',
    descriptionKey: 'home.features.security.description',
  },
  {
    id: 'support',
    icon: <SupportAgentIcon sx={{ fontSize: 40 }} />,
    titleKey: 'home.features.support.title',
    descriptionKey: 'home.features.support.description',
  },
  {
    id: 'payment',
    icon: <PaymentsIcon sx={{ fontSize: 40 }} />,
    titleKey: 'home.features.payment.title',
    descriptionKey: 'home.features.payment.description',
  },
];

export const HomeFeatures = () => {
  const { t } = useTranslation();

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
        ease: "easeOut",
      },
    },
  };

  return (
    <Box
      component={motion.div}
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true, margin: "-100px" }}
      variants={containerVariants}
      sx={{
        py: { xs: 8, md: 12 },
        bgcolor: 'rgb(255, 242, 242)',
      }}
    >
      <Container maxWidth="lg">
        <Typography
          component={motion.h2}
          variants={itemVariants}
          variant="h2"
          align="center"
          sx={{
            mb: 8,
            color: 'rgb(45, 51, 107)',
            fontWeight: 700,
            fontSize: { xs: '2rem', md: '2.5rem' },
          }}
        >
          {t('home.features.title')}
        </Typography>

        <Grid container spacing={4}>
          {features.map((feature) => (
            <Grid item xs={12} sm={6} md={3} key={feature.id}>
              <MotionBox
                variants={itemVariants}
                sx={{
                  height: '100%',
                  p: 4,
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  textAlign: 'center',
                  borderRadius: 4,
                  bgcolor: 'white',
                  transition: 'all 0.3s ease',
                  '&:hover': {
                    transform: 'translateY(-8px)',
                    boxShadow: '0 8px 24px rgba(0,0,0,0.1)',
                    '& .feature-icon': {
                      color: 'rgb(120, 134, 199)',
                      transform: 'scale(1.1)',
                    },
                  },
                }}
              >
                <Box
                  className="feature-icon"
                  sx={{
                    color: 'rgb(45, 51, 107)',
                    mb: 3,
                    transition: 'all 0.3s ease',
                  }}
                >
                  {feature.icon}
                </Box>
                <Typography
                  variant="h5"
                  sx={{
                    mb: 2,
                    color: 'rgb(45, 51, 107)',
                    fontWeight: 600,
                  }}
                >
                  {t(feature.titleKey)}
                </Typography>
                <Typography
                  sx={{
                    color: 'rgb(120, 134, 199)',
                    lineHeight: 1.7,
                  }}
                >
                  {t(feature.descriptionKey)}
                </Typography>
              </MotionBox>
            </Grid>
          ))}
        </Grid>
      </Container>
    </Box>
  );
};
