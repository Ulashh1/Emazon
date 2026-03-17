import React, { useState, useEffect } from 'react';
import {
  Box,
  Container,
  Grid,
  Paper,
  Typography,
  Button,
  useTheme,
  Badge,
  Tooltip,
  CircularProgress
} from '@mui/material';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  Category as CategoryIcon,
  Inventory as InventoryIcon,
  People as PeopleIcon,
  ShoppingCart as OrdersIcon,
  Settings as SettingsIcon,
  Store as StoreIcon,
  Notifications as NotificationsIcon
} from '@mui/icons-material';
import { collection, query, where, getDocs, Timestamp } from 'firebase/firestore';
import { db } from '../../config/firebase';

const MotionPaper = motion(Paper);

const AdminDashboard = () => {
  const { t } = useTranslation();
  const theme = useTheme();
  const navigate = useNavigate();
  const [pendingApplicationsCount, setPendingApplicationsCount] = useState<number | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  // Bekleyen başvuru sayısını getir
  useEffect(() => {
    const fetchPendingApplicationsCount = async () => {
      setIsLoading(true);
      try {
        const applicationsRef = collection(db, 'sellerApplications');
        const q = query(applicationsRef, where('status', '==', 'pending'));
        const querySnapshot = await getDocs(q);
        setPendingApplicationsCount(querySnapshot.size);
      } catch (error) {
        console.error('Bekleyen başvurular sayısı alınamadı:', error);
        setPendingApplicationsCount(null);
      } finally {
        setIsLoading(false);
      }
    };

    fetchPendingApplicationsCount();
  }, []);

  const adminMenuItems = [
    // Satıcı Başvuruları kartını öne taşıdık
    {
      title: t('admin.sellerApplications.title', { defaultValue: 'Satıcı Başvuruları' }),
      icon: 
        <Badge 
          badgeContent={isLoading ? <CircularProgress size={12} color="warning" /> : pendingApplicationsCount} 
          color="error"
          max={99}
          overlap="circular"
          sx={{ 
            '& .MuiBadge-badge': { 
              fontSize: '0.8rem', 
              fontWeight: 'bold',
              color: 'white',
              animation: pendingApplicationsCount && pendingApplicationsCount > 0 ? 
                'pulse 1.5s infinite' : 'none'
            }
          }}
        >
          <StoreIcon sx={{ fontSize: 40 }} />
        </Badge>,
      description: t('admin.sellerApplications.description', { defaultValue: 'Satıcı başvurularını incele ve yönet' }),
      path: '/admin/seller-applications',
      color: pendingApplicationsCount && pendingApplicationsCount > 0 ? 
        theme.palette.error.dark : '#7E57C2', // Bekleyen başvuru varsa kırmızı tonda
      highlight: true // Öne çıkarılmış kart
    },
    {
      title: t('admin.categories.title'),
      icon: <CategoryIcon sx={{ fontSize: 40 }} />,
      description: t('admin.categories.description'),
      path: '/admin/categories',
      color: theme.palette.primary.light
    },
    {
      title: t('admin.products.title'),
      icon: <InventoryIcon sx={{ fontSize: 40 }} />,
      description: t('admin.products.description'),
      path: '/admin/products',
      color: theme.palette.secondary.light
    },
    {
      title: t('admin.users.title'),
      icon: <PeopleIcon sx={{ fontSize: 40 }} />,
      description: t('admin.users.description'),
      path: '/admin/users',
      color: theme.palette.success.light
    },
    {
      title: t('admin.orders.title'),
      icon: <OrdersIcon sx={{ fontSize: 40 }} />,
      description: t('admin.orders.description'),
      path: '/admin/orders',
      color: theme.palette.info.light
    },
    {
      title: t('admin.settings.title'),
      icon: <SettingsIcon sx={{ fontSize: 40 }} />,
      description: t('admin.settings.description'),
      path: '/admin/settings',
      color: theme.palette.warning.light
    }
  ];

  return (
    <Container maxWidth="lg" sx={{ mt: 4, mb: 4 }}>
      <Box sx={{ mb: 4 }}>
        <Typography variant="h4" component="h1" gutterBottom>
          {t('admin.dashboard.title')}
        </Typography>
        <Typography variant="subtitle1" color="text.secondary">
          {t('admin.dashboard.subtitle')}
        </Typography>
      </Box>

      <Grid container spacing={3}>
        {adminMenuItems.map((item, index) => (
          <Grid item xs={12} sm={6} md={4} key={index}>
            <MotionPaper
              whileHover={{ 
                scale: 1.03,
                boxShadow: '0 8px 16px rgba(0,0,0,0.1)'
              }}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ 
                duration: 0.3,
                delay: index * 0.1
              }}
              sx={{
                p: 3,
                height: '100%',
                display: 'flex',
                flexDirection: 'column',
                cursor: 'pointer',
                bgcolor: item.color,
                color: 'white',
                boxShadow: item.highlight ? '0 6px 20px rgba(0,0,0,0.2)' : 'inherit',
                border: item.highlight ? `2px solid ${theme.palette.error.light}` : 'none',
                position: 'relative',
                overflow: 'visible'
              }}
              onClick={() => navigate(item.path)}
            >
              {item.highlight && pendingApplicationsCount && pendingApplicationsCount > 0 && (
                <Tooltip title={t('admin.sellerApplications.pendingTooltip', { defaultValue: 'Bekleyen başvurular mevcut' })}>
                  <Box 
                    sx={{ 
                      position: 'absolute', 
                      top: -10, 
                      right: -10, 
                      bgcolor: 'error.main',
                      color: 'white',
                      borderRadius: '50%',
                      width: 24,
                      height: 24,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      animation: 'pulse 1.5s infinite',
                      '@keyframes pulse': {
                        '0%': { boxShadow: '0 0 0 0 rgba(244, 67, 54, 0.7)' },
                        '70%': { boxShadow: '0 0 0 10px rgba(244, 67, 54, 0)' },
                        '100%': { boxShadow: '0 0 0 0 rgba(244, 67, 54, 0)' },
                      }
                    }}
                  >
                    <NotificationsIcon sx={{ fontSize: 16 }} />
                  </Box>
                </Tooltip>
              )}
              <Box sx={{ mb: 2 }}>
                {item.icon}
              </Box>
              <Typography variant="h6" component="h2" gutterBottom>
                {item.title}
              </Typography>
              <Typography variant="body2">
                {item.description}
              </Typography>
              {item.highlight && pendingApplicationsCount !== null && (
                <Typography 
                  variant="body1" 
                  sx={{ 
                    mt: 'auto', 
                    pt: 2, 
                    fontWeight: 'bold',
                    color: 'white',
                    textAlign: 'center'
                  }}
                >
                  {pendingApplicationsCount === 0 
                    ? t('admin.sellerApplications.noApplications', { defaultValue: 'Bekleyen başvuru yok' })
                    : t('admin.sellerApplications.pendingApplications', { count: pendingApplicationsCount, defaultValue: `${pendingApplicationsCount} Bekleyen başvuru` })
                  }
                </Typography>
              )}
            </MotionPaper>
          </Grid>
        ))}
      </Grid>
    </Container>
  );
};

export default AdminDashboard; 