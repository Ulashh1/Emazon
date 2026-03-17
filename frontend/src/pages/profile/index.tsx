import { useState } from 'react';
import {
  Box,
  Container,
  Typography,
  TextField,
  Button,
  Paper,
  Grid,
  Avatar,
  Snackbar,
  Alert,
  Card,
  CardContent,
  Divider,
} from '@mui/material';
import { useTranslation } from 'react-i18next';
import { AccountCircle as AccountCircleIcon } from '@mui/icons-material';
import { useAuth } from '../../contexts/AuthContext';
import { doc, updateDoc } from 'firebase/firestore';
import { db } from '../../config/firebase';

const ProfilePage = () => {
  const { t } = useTranslation();
  const { user, profile, updateProfile } = useAuth();
  const [formData, setFormData] = useState({
    firstName: profile?.firstName || '',
    lastName: profile?.lastName || '',
  });
  const [loading, setLoading] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);
  const [error, setError] = useState('');

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const result = await updateProfile({
        firstName: formData.firstName,
        lastName: formData.lastName,
      });

      if (!result.success) {
        throw new Error(result.error);
      }

      setShowSuccess(true);
    } catch (err: any) {
      setError(err.message || t('profile.updateError'));
    } finally {
      setLoading(false);
    }
  };

  const makeAdmin = async () => {
    if (!user) return;
    
    try {
      setLoading(true);
      const userRef = doc(db, 'users', user.uid);
      await updateDoc(userRef, {
        role: 'admin',
        updatedAt: new Date()
      });
      setShowSuccess(true);
      alert('Admin yetkisi verildi! Lütfen çıkış yapıp tekrar giriş yapın.');
    } catch (err: any) {
      setError(err.message || 'Admin yetkisi verilemedi');
      console.error('Admin yetkisi verilirken hata oluştu:', err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Container maxWidth="md" sx={{ py: 4 }}>
      <Paper elevation={3} sx={{ p: 4, borderRadius: 2 }}>
        <Box
          sx={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            mb: 4,
          }}
        >
          <Avatar
            sx={{ width: 100, height: 100, mb: 2, bgcolor: 'primary.main' }}
          >
            {profile?.firstName?.[0]?.toUpperCase() || user?.email?.[0]?.toUpperCase()}
          </Avatar>
          <Typography variant="h4" gutterBottom>
            {t('profile.title')}
          </Typography>
        </Box>

        <form onSubmit={handleSubmit}>
          <Grid container spacing={3}>
            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                label={t('profile.firstName')}
                name="firstName"
                value={formData.firstName}
                onChange={handleChange}
                required
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                label={t('profile.lastName')}
                name="lastName"
                value={formData.lastName}
                onChange={handleChange}
                required
              />
            </Grid>
            <Grid item xs={12}>
              <TextField
                fullWidth
                label={t('profile.email')}
                value={user?.email || ''}
                disabled
              />
            </Grid>
            <Grid item xs={12}>
              <Button
                type="submit"
                variant="contained"
                color="primary"
                size="large"
                disabled={loading}
                fullWidth
              >
                {t('profile.update')}
              </Button>
            </Grid>
          </Grid>
        </form>

        <Divider sx={{ my: 4 }} />
        
        <Box sx={{ mt: 3 }}>
          <Typography variant="h6" gutterBottom>
            Yönetici Araçları
          </Typography>
          <Button
            variant="contained"
            color="secondary"
            onClick={makeAdmin}
            disabled={loading}
          >
            Admin Yetkisi Ver
          </Button>
        </Box>
      </Paper>

      <Card sx={{ mt: 4 }}>
        <CardContent>
          <Typography variant="h6" color="primary" gutterBottom>
            {t('profile.accountInfo')}
          </Typography>
          <Grid container spacing={2}>
            <Grid item xs={12} sm={6}>
              <Typography variant="body2" color="text.secondary">
                {t('profile.accountCreated')}
              </Typography>
              <Typography variant="body1">
                {profile?.createdAt ? new Date(profile.createdAt as any).toLocaleDateString() : '-'}
              </Typography>
            </Grid>
            <Grid item xs={12} sm={6}>
              <Typography variant="body2" color="text.secondary">
                {t('profile.lastUpdated')}
              </Typography>
              <Typography variant="body1">
                {profile?.updatedAt ? new Date(profile.updatedAt as any).toLocaleDateString() : '-'}
              </Typography>
            </Grid>
            <Grid item xs={12} sm={6}>
              <Typography variant="body2" color="text.secondary">
                {t('profile.role')}
              </Typography>
              <Typography variant="body1">
                {profile?.role === 'admin' ? 'Yönetici' : 'Kullanıcı'}
              </Typography>
            </Grid>
          </Grid>
        </CardContent>
      </Card>

      <Snackbar
        open={showSuccess}
        autoHideDuration={3000}
        onClose={() => setShowSuccess(false)}
      >
        <Alert severity="success" sx={{ width: '100%' }}>
          {t('profile.updateSuccess')}
        </Alert>
      </Snackbar>

      <Snackbar
        open={!!error}
        autoHideDuration={3000}
        onClose={() => setError('')}
      >
        <Alert severity="error" sx={{ width: '100%' }}>
          {error}
        </Alert>
      </Snackbar>
    </Container>
  );
};

export default ProfilePage; 