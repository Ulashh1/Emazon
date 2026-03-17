import React, { useEffect, useState, useCallback } from 'react';
import {
  Container,
  Typography,
  Box,
  Paper,
  Card,
  CardContent,
  Button,
  Alert,
  CircularProgress,
  useTheme,
  Grid,
  Dialog,
  DialogTitle,
  DialogContent,
  FormControlLabel,
  Switch,
  Badge
} from '@mui/material';
import { motion } from 'framer-motion';
import { useAuth } from '../hooks/useAuth';
import { format } from 'date-fns';
import { tr } from 'date-fns/locale';
import { useTranslation } from 'react-i18next';
import { authService, UserProfile } from '../services/authService';
import {
  People,
  Settings,
  ShoppingCart,
  Category,
  Assessment,
  ExitToApp,
  Store,
  Notifications
} from '@mui/icons-material';
import { UsersTable } from '../components/admin/UsersTable';
import testUsers from '../data/testUsers.json';
import { useNavigate } from 'react-router-dom';
import { collection, query, where, getDocs } from 'firebase/firestore';
import { db } from '../config/firebase';

const MotionCard = motion(Card);
const MotionBox = motion(Box);

export const Admin: React.FC = () => {
  const { t } = useTranslation();
  const theme = useTheme();
  const navigate = useNavigate();
  const { profile } = useAuth();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [openUsersDialog, setOpenUsersDialog] = useState(false);
  const [useTestData, setUseTestData] = useState(false);
  const [allUsers, setAllUsers] = useState<UserProfile[]>([]);
  const [pendingApplicationsCount, setPendingApplicationsCount] = useState<number | null>(null);
  const [loadingApplications, setLoadingApplications] = useState(false);

  const loadAllUsers = useCallback(async () => {
    try {
      const users = await authService.getAllUsers();
      setAllUsers(users);
    } catch (error) {
      console.error('Error loading users:', error);
      throw error;
    }
  }, []);

  // Bekleyen başvuru sayısını getir
  const fetchPendingApplicationsCount = useCallback(async () => {
    setLoadingApplications(true);
    try {
      const applicationsRef = collection(db, 'sellerApplications');
      const q = query(applicationsRef, where('status', '==', 'pending'));
      const querySnapshot = await getDocs(q);
      setPendingApplicationsCount(querySnapshot.size);
    } catch (error) {
      console.error('Bekleyen başvurular sayısı alınamadı:', error);
      setPendingApplicationsCount(null);
    } finally {
      setLoadingApplications(false);
    }
  }, []);

  const fetchUsers = useCallback(async () => {
    try {
      setLoading(true);
      if (useTestData) {
        const formattedTestUsers = testUsers.map(user => ({
          ...user,
          createdAt: new Date(user.createdAt),
          updatedAt: new Date(user.updatedAt),
          role: user.role as "admin" | "user"
        }));
        setAllUsers(formattedTestUsers as UserProfile[]);
      } else {
        await loadAllUsers();
      }
      setError(null);
    } catch (err) {
      console.error('Error fetching users:', err);
      setError(t('admin.loadError'));
    } finally {
      setLoading(false);
    }
  }, [useTestData, loadAllUsers, t]);

  useEffect(() => {
    fetchUsers();
    fetchPendingApplicationsCount();
  }, [fetchUsers, fetchPendingApplicationsCount]);

  const adminCards = [
    {
      title: t('admin.userManagement'),
      icon: <People sx={{ fontSize: 40, color: theme.palette.primary.main }} />,
      description: t('admin.userManagementDesc'),
      onClick: () => setOpenUsersDialog(true),
      color: '#E3F2FD'
    },
    {
      title: t('admin.sellerApplications.title', { defaultValue: 'Satıcı Başvuruları' }),
      icon: 
        <Badge 
          badgeContent={loadingApplications ? <CircularProgress size={12} color="warning" /> : pendingApplicationsCount} 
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
          <Store sx={{ fontSize: 40, color: theme.palette.primary.main }} />
        </Badge>,
      description: t('admin.sellerApplications.description', { defaultValue: 'Satıcı başvurularını incele ve yönet' }),
      onClick: () => navigate('/admin/seller-applications'),
      color: pendingApplicationsCount && pendingApplicationsCount > 0 ? 
        '#FFEBEE' : '#F3E5F5', // Bekleyen başvuru varsa daha dikkat çekici bir renk
      highlight: Boolean(pendingApplicationsCount && pendingApplicationsCount > 0) // Bekleyen varsa vurgula
    },
    // İleride eklenecek diğer kartlar için örnekler:
    /*
    {
      title: t('admin.productManagement'),
      icon: <Category sx={{ fontSize: 40, color: theme.palette.primary.main }} />,
      description: t('admin.productManagementDesc'),
      onClick: () => {},
      color: '#E8F5E9'
    },
    {
      title: t('admin.orderManagement'),
      icon: <ShoppingCart sx={{ fontSize: 40, color: theme.palette.primary.main }} />,
      description: t('admin.orderManagementDesc'),
      onClick: () => {},
      color: '#FFF3E0'
    },
    {
      title: t('admin.siteSettings'),
      icon: <Settings sx={{ fontSize: 40, color: theme.palette.primary.main }} />,
      description: t('admin.siteSettingsDesc'),
      onClick: () => {},
      color: '#E0F7FA'
    },
    {
      title: t('admin.reports'),
      icon: <Assessment sx={{ fontSize: 40, color: theme.palette.primary.main }} />,
      description: t('admin.reportsDesc'),
      onClick: () => {},
      color: '#E1F5FE'
    },
    */
  ];

  // Admin olmayan kullanıcıları engelle
  if (profile?.role !== 'admin') {
    return (
      <Container maxWidth="lg" sx={{ mt: 8, mb: 4 }}>
        <Alert severity="error">
          {t('admin.accessDenied')}
        </Alert>
      </Container>
    );
  }

  return (
    <Container component="main" maxWidth="lg" sx={{ pt: 16, pb: 4 }}>
      <MotionBox
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
      >
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 4 }}>
          <Typography
            variant="h4"
            gutterBottom
            sx={{
              fontWeight: 700,
              color: theme.palette.primary.main,
              mb: 0
            }}
          >
            {t('admin.title')}
          </Typography>
          
          <Button
            variant="contained"
            color="primary"
            startIcon={<ExitToApp />}
            onClick={() => window.location.href = '/profile'}
            sx={{
              boxShadow: 2,
              '&:hover': {
                boxShadow: 4
              }
            }}
          >
            {t('admin.backToProfile')}
          </Button>
        </Box>

        {error && (
          <Alert severity="error" sx={{ mb: 2 }}>
            {t('admin.loadError')}
          </Alert>
        )}

        <Box sx={{ mb: 3, display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <Typography variant="h5">{t('admin.userManagement')}</Typography>
          <FormControlLabel 
            control={<Switch checked={useTestData} onChange={() => setUseTestData(!useTestData)} />} 
            label={t('admin.useTestData')} 
          />
        </Box>

        <Grid container spacing={3}>
          {adminCards.map((card, index) => (
            <Grid item xs={12} sm={6} md={4} key={index}>
              <MotionCard
                whileHover={{ 
                  scale: 1.03,
                  boxShadow: '0 8px 16px rgba(0,0,0,0.1)'
                }}
                sx={{ 
                  height: '100%',
                  cursor: 'pointer',
                  backgroundColor: card.color || 'white',
                  borderRadius: 2,
                  overflow: 'hidden',
                  transition: 'all 0.3s ease',
                  position: 'relative', 
                  border: card.highlight ? `2px solid ${theme.palette.error.main}` : 'none',
                  boxShadow: card.highlight ? '0 4px 12px rgba(0,0,0,0.15)' : 'none'
                }}
                onClick={card.onClick}
              >
                {card.highlight && (
                  <Box 
                    sx={{ 
                      position: 'absolute', 
                      top: -8, 
                      right: -8, 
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
                    <Notifications sx={{ fontSize: 14 }} />
                  </Box>
                )}
                <CardContent sx={{ p: 3, height: '100%', display: 'flex', flexDirection: 'column' }}>
                  <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                    {card.icon}
                    <Typography variant="h6" sx={{ ml: 2, fontWeight: 600 }}>
                      {card.title}
                    </Typography>
                  </Box>
                  <Typography variant="body2" color="text.secondary" sx={{ flexGrow: 1 }}>
                    {card.description}
                  </Typography>
                  {card.highlight && pendingApplicationsCount !== null && pendingApplicationsCount > 0 && (
                    <Typography 
                      variant="body2" 
                      sx={{ 
                        mt: 2, 
                        color: theme.palette.error.main,
                        fontWeight: 'bold',
                        textAlign: 'center'
                      }}
                    >
                      {t('admin.sellerApplications.pendingApplications', { count: pendingApplicationsCount, defaultValue: `${pendingApplicationsCount} Bekleyen başvuru` })}
                    </Typography>
                  )}
                </CardContent>
              </MotionCard>
            </Grid>
          ))}
        </Grid>
      </MotionBox>

      {/* Kullanıcı Yönetimi Dialog */}
      <Dialog 
        open={openUsersDialog} 
        onClose={() => setOpenUsersDialog(false)}
        maxWidth="lg"
        fullWidth
      >
        <DialogTitle sx={{ bgcolor: theme.palette.primary.main, color: 'white' }}>
          {t('admin.userManagement')}
        </DialogTitle>
        <DialogContent sx={{ mt: 2, minHeight: '60vh' }}>
          {loading ? (
            <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100%' }}>
              <CircularProgress />
            </Box>
          ) : (
            <UsersTable users={allUsers} onRefresh={fetchUsers} />
          )}
        </DialogContent>
      </Dialog>
    </Container>
  );
};

export default Admin; 