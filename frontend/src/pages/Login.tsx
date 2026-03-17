import {
  Container,
  Paper,
  Typography,
  Link,
  Box,
  useTheme,
  useMediaQuery
} from '@mui/material';
import { Link as RouterLink } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { motion } from 'framer-motion';
import { LoginForm } from '../components/features/auth/LoginForm';
import { useState, useEffect } from 'react';

const MotionPaper = motion(Paper);
const MotionBox = motion(Box);
const MotionTypography = motion(Typography);

function Login() {
  const { t } = useTranslation();
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'));
  const [cursorPosition, setCursorPosition] = useState({ x: 0, y: 0 });

  // Mouse hareketi takibi
  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      setCursorPosition({ x: e.clientX, y: e.clientY });
    };

    window.addEventListener('mousemove', handleMouseMove);
    return () => window.removeEventListener('mousemove', handleMouseMove);
  }, []);

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        when: "beforeChildren",
        staggerChildren: 0.2
      }
    }
  };

  const itemVariants = {
    hidden: { y: 20, opacity: 0 },
    visible: {
      y: 0,
      opacity: 1,
      transition: {
        type: "spring",
        stiffness: 100
      }
    }
  };

  // Arka plan blobları için animasyon tanımları
  const blobVariants = {
    initial: {
      filter: 'blur(80px)',
      opacity: 0.6
    },
    animate: {
      filter: 'blur(80px)',
      opacity: 0.6,
      scale: [1, 1.1, 1],
      rotate: [0, 10, 0],
      transition: {
        repeat: Infinity,
        repeatType: "reverse" as const,
        duration: 20
      }
    }
  };

  return (
    <Container component="main" maxWidth="sm">
      <MotionBox
        initial="hidden"
        animate="visible"
        variants={containerVariants}
        sx={{
          minHeight: '100vh',
          mt: 0,
          pt: 8,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          position: 'relative',
          overflow: 'hidden'
        }}
      >
        {/* Animasyonlu arka plan unsurları */}
        <Box
          component={motion.div}
          initial="initial"
          animate="animate"
          variants={blobVariants}
          sx={{
            position: 'absolute',
            width: '700px',
            height: '700px',
            background: `linear-gradient(45deg, ${theme.palette.primary.dark}33, ${theme.palette.secondary.dark}33)`,
            zIndex: -1,
            top: '30%',
            left: '50%',
            transform: 'translate(-50%, -50%)',
            borderRadius: '60% 40% 70% 30% / 60% 30% 70% 40%'
          }}
          style={{
            x: (cursorPosition.x - window.innerWidth / 2) / 50,
            y: (cursorPosition.y - window.innerHeight / 2) / 50
          }}
        />

        <Box
          component={motion.div}
          initial="initial"
          animate="animate"
          variants={{
            ...blobVariants,
            animate: {
              ...blobVariants.animate,
              rotate: [0, -10, 0]
            }
          }}
          sx={{
            position: 'absolute',
            width: '600px',
            height: '600px',
            background: `linear-gradient(135deg, ${theme.palette.secondary.dark}33, ${theme.palette.primary.dark}33)`,
            filter: 'blur(80px)',
            zIndex: -1,
            top: '60%',
            left: '50%',
            transform: 'translate(-50%, -50%)',
            borderRadius: '40% 60% 30% 70% / 40% 50% 60% 50%'
          }}
          style={{
            x: (cursorPosition.x - window.innerWidth / 2) / -30,
            y: (cursorPosition.y - window.innerHeight / 2) / -30
          }}
        />

        {/* Hareketli parçacıklar */}
        {!isMobile && Array.from({ length: 8 }).map((_, i) => (
          <Box
            key={i}
            component={motion.div}
            initial={{ 
              x: Math.random() * 100 - 50, 
              y: Math.random() * 100 - 50,
              opacity: 0.2 + Math.random() * 0.3,
              scale: 0.5 + Math.random() * 0.5
            }}
            animate={{ 
              x: Math.random() * 200 - 100,
              y: Math.random() * 200 - 100,
              opacity: [0.2, 0.5, 0.2],
              scale: [0.5, 0.8, 0.5],
              rotate: [0, 180, 360]
            }}
            transition={{
              duration: 5 + Math.random() * 10,
              repeat: Infinity,
              repeatType: "reverse"
            }}
            sx={{
              position: 'absolute',
              width: 10 + i * 4,
              height: 10 + i * 4,
              borderRadius: '50%',
              background: i % 2 === 0 
                ? theme.palette.primary.main 
                : theme.palette.secondary.main,
              filter: 'blur(2px)',
              zIndex: -1
            }}
          />
        ))}

        <MotionPaper
          variants={itemVariants}
          elevation={10}
          sx={{
            p: 4,
            width: '100%',
            background: 'rgba(255, 255, 255, 0.95)',
            backdropFilter: 'blur(10px)',
            border: '1px solid rgba(255, 255, 255, 0.3)',
            borderRadius: 3,
            boxShadow: '0 8px 32px rgba(0, 0, 0, 0.2)',
            overflow: 'hidden',
            position: 'relative'
          }}
        >
          {/* Animasyonlu üst çizgi */}
          <Box
            component={motion.div}
            initial={{ width: 0 }}
            animate={{ width: '100%' }}
            transition={{ duration: 1, delay: 0.5 }}
            sx={{
              height: '4px',
              background: `linear-gradient(90deg, ${theme.palette.primary.dark}, ${theme.palette.secondary.dark})`,
              position: 'absolute',
              top: 0,
              left: 0
            }}
          />

          {/* Animasyonlu köşe daireleri */}
          {[
            { top: -10, right: -10 },
            { top: -10, left: -10 },
            { bottom: -10, right: -10 },
            { bottom: -10, left: -10 }
          ].map((pos, i) => (
            <Box
              key={i}
              component={motion.div}
              initial={{ scale: 0, borderRadius: '50%' }}
              animate={{ scale: 1 }}
              transition={{ duration: 0.8, delay: 1 + i * 0.2, type: 'spring' }}
              sx={{
                position: 'absolute',
                ...pos,
                width: 20,
                height: 20,
                background: `linear-gradient(45deg, ${theme.palette.primary.dark}, ${theme.palette.secondary.dark})`,
                borderRadius: '50%',
                zIndex: 2
              }}
            />
          ))}

          <MotionTypography
            variant="h4"
            align="center"
            sx={{
              mb: 3,
              fontWeight: 700,
              background: `-webkit-linear-gradient(45deg, ${theme.palette.primary.dark}, ${theme.palette.secondary.dark})`,
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent'
            }}
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.2, type: 'spring' }}
          >
            {t('auth.signIn')}
          </MotionTypography>

          <LoginForm />

          <MotionBox
            sx={{ mt: 3, textAlign: 'center' }}
            variants={itemVariants}
          >
            <Link
              component={RouterLink}
              to="/register"
              variant="body2"
              sx={{
                color: theme.palette.primary.dark,
                textDecoration: 'none',
                position: 'relative',
                fontWeight: 500,
                display: 'inline-block',
                '&:hover': {
                  '&::after': {
                    width: '100%'
                  }
                },
                '&::after': {
                  content: '""',
                  position: 'absolute',
                  bottom: -2,
                  left: 0,
                  width: 0,
                  height: '2px',
                  backgroundColor: theme.palette.primary.dark,
                  transition: 'width 0.3s ease'
                }
              }}
            >
              <motion.span
                initial={{ opacity: 0.8 }}
                whileHover={{ 
                  opacity: 1,
                  scale: 1.05,
                  transition: { duration: 0.2 }
                }}
              >
                {t('auth.dontHaveAccount')}
              </motion.span>
            </Link>
          </MotionBox>
        </MotionPaper>
      </MotionBox>
    </Container>
  );
}

export default Login;
