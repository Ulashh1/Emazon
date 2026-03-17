import { useState, useEffect } from 'react';
import {
  Container,
  Paper,
  Typography,
  Box,
  TextField,
  Button,
  Grid,
  Avatar,
  useTheme,
  Divider,
  Alert,
  IconButton,
  Card,
  CardContent,
  Chip,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogContentText,
  DialogActions,
  Link,
  Menu,
  MenuItem,
  Popover,
  FormControlLabel,
  Checkbox,
  CircularProgress,
  Select,
  FormControl,
  InputLabel,
  SelectChangeEvent
} from '@mui/material';
import { useTranslation } from 'react-i18next';
import { motion } from 'framer-motion';
import { useAuth } from '../hooks/useAuth';
import { useNavigate } from 'react-router-dom';
import { 
  Person, 
  PhotoCamera, 
  Edit, 
  Save, 
  Security, 
  LocalShipping, 
  LocationOn,
  Add,
  ShoppingBag,
  Payment,
  Message,
  Headset,
  FormatListBulleted,
  PhoneAndroid,
  ExitToApp,
  AdminPanelSettings,
  Delete,
  AccountCircle,
  Home,
  Notifications,
  Lock,
  Phone,
  Close,
  Store
} from '@mui/icons-material';
import { Link as RouterLink } from 'react-router-dom';
import { Address } from '../services/authService';

const MotionPaper = motion(Paper);
const MotionBox = motion(Box);
const MotionCard = motion(Card);

// Ülkeler listesi
const countries = [
  "Türkiye", "Amerika Birleşik Devletleri", "Almanya", "İngiltere", "Fransa", 
  "İtalya", "İspanya", "Rusya", "Çin", "Japonya", "Güney Kore", "Hindistan", 
  "Brezilya", "Kanada", "Avustralya", "Yeni Zelanda", "Meksika", "Arjantin", 
  "Belçika", "Hollanda", "Portekiz", "İsviçre", "Avusturya", "İsveç", "Norveç", 
  "Danimarka", "Finlandiya", "Yunanistan", "Polonya", "Çek Cumhuriyeti", 
  "Macaristan", "Romanya", "Bulgaristan", "Ukrayna", "İrlanda", "İzlanda"
];

function Profile() {
  const { t } = useTranslation();
  const theme = useTheme();
  const { user, profile, updateProfile, logout } = useAuth();
  const navigate = useNavigate();
  const [success, setSuccess] = useState('');
  const [error, setError] = useState('');
  const [openAddressDialog, setOpenAddressDialog] = useState(false);
  const [openAddressFormDialog, setOpenAddressFormDialog] = useState(false);
  const [openPasswordDialog, setOpenPasswordDialog] = useState(false);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [editAddressId, setEditAddressId] = useState<string | null>(null);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [addressToDelete, setAddressToDelete] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const [formData, setFormData] = useState({
    firstName: profile?.firstName || '',
    lastName: profile?.lastName || '',
    email: user?.email || ''
  });

  const [passwordForm, setPasswordForm] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: ''
  });

  const [newAddress, setNewAddress] = useState<Omit<Address, 'id'>>({
    title: '',
    fullName: '',
    address: '',
    city: '',
    postalCode: '',
    country: 'Türkiye',
    phone: '',
    isDefault: false
  });

  // Kullanıcı adreslerini tut
  const [addresses, setAddresses] = useState<Address[]>([]);

  // Demo verisi - Gerçek uygulama için backend'den çekilecek
  const [orders, setOrders] = useState([
    {
      id: 'ORD12345',
      date: '2023-02-15',
      total: 1250.99,
      status: 'delivered',
      items: 3
    },
    {
      id: 'ORD12346',
      date: '2023-01-28',
      total: 459.50,
      status: 'processing',
      items: 1
    }
  ]);

  useEffect(() => {
    // Profil resmi önizleme
    if (selectedFile) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setPreviewUrl(reader.result as string);
      };
      reader.readAsDataURL(selectedFile);
    } else {
      setPreviewUrl(null);
    }
  }, [selectedFile]);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setSelectedFile(e.target.files[0]);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handlePasswordChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setPasswordForm({
      ...passwordForm,
      [e.target.name]: e.target.value
    });
  };

  const handleAddressChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setNewAddress({
      ...newAddress,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      // Gerçek uygulamada profil güncelleme işlemi
      // await updateProfile(formData);
      setSuccess(t('profile.updateSuccess'));
      setTimeout(() => setSuccess(''), 3000);
    } catch (err) {
      setError(t('profile.updateError'));
      setTimeout(() => setError(''), 3000);
    }
  };

  const handlePasswordSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (passwordForm.newPassword !== passwordForm.confirmPassword) {
      setError(t('auth.errors.passwordMatch'));
      return;
    }
    
    try {
      // Gerçek uygulamada şifre değiştirme işlemi
      setSuccess(t('profile.passwordChangeSuccess'));
      setPasswordForm({
        currentPassword: '',
        newPassword: '',
        confirmPassword: ''
      });
      setOpenPasswordDialog(false);
      setTimeout(() => setSuccess(''), 3000);
    } catch (err) {
      setError(t('profile.passwordChangeError'));
      setTimeout(() => setError(''), 3000);
    }
  };

  // Kullanıcı adreslerini yükle
  const loadUserAddresses = async () => {
    try {
      if (user && profile) {
        setIsLoading(true);
        // Profil bilgisinden adresleri al
        setAddresses(profile.addresses || []);
      }
    } catch (err) {
      console.error('Adresler yüklenirken hata oluştu:', err);
      setError(t('profile.addressLoadError', { defaultValue: 'Adresler yüklenirken bir hata oluştu' }));
    } finally {
      setIsLoading(false);
    }
  };

  // Sayfa yüklendiğinde kullanıcı adreslerini yükle
  useEffect(() => {
    if (user && profile) {
      loadUserAddresses();
    }
  }, [user, profile]);

  const handleAddAddress = async () => {
    try {
      if (!user) return;
      
      setIsLoading(true);
      
      if (editAddressId) {
        // Mevcut adresi güncelle
        const updatedAddresses = addresses.map(addr => 
          addr.id === editAddressId ? { ...newAddress, id: editAddressId } : addr
        );
        
        // Eğer bu adres varsayılan olarak işaretlendiyse, diğerlerini güncelle
        if (newAddress.isDefault) {
          updatedAddresses.forEach(addr => {
            if (addr.id !== editAddressId) {
              addr.isDefault = false;
            }
          });
        }
        
        await updateProfile({ addresses: updatedAddresses });
        setAddresses(updatedAddresses);
        setSuccess(t('profile.addressUpdated', { defaultValue: 'Adres başarıyla güncellendi' }));
      } else {
        // Yeni adres ekle
        const newId = generateUUID(); // UUID oluştur
        const addressToAdd: Address = {
          ...newAddress,
          id: newId
        };
        
        // Eğer varsayılan adres ise veya ilk adres ise, tüm adreslerin varsayılan durumunu kaldır
        const updatedAddresses = [...addresses];
        if (newAddress.isDefault || addresses.length === 0) {
          updatedAddresses.forEach(addr => {
            addr.isDefault = false;
          });
          addressToAdd.isDefault = true;
        }
        
        updatedAddresses.push(addressToAdd);
        
        await updateProfile({ addresses: updatedAddresses });
        setAddresses(updatedAddresses);
        setSuccess(t('profile.addressAdded', { defaultValue: 'Adres başarıyla eklendi' }));
      }
      
      // Formu temizle ve dialog kapat
      setOpenAddressDialog(false);
      setEditAddressId(null);
      setNewAddress({
        title: '',
        fullName: '',
        address: '',
        city: '',
        postalCode: '',
        country: 'Türkiye',
        phone: '',
        isDefault: false
      });
    } catch (err) {
      console.error('Adres eklenirken/güncellenirken hata oluştu:', err);
      setError(t('profile.addressSaveError', { defaultValue: 'Adres kaydedilirken bir hata oluştu' }));
    } finally {
      setIsLoading(false);
    }
  };

  // UUID oluşturucu (authService'teki fonksiyonun aynısı)
  function generateUUID(): string {
    return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function(c) {
      const r = Math.random() * 16 | 0;
      const v = c === 'x' ? r : (r & 0x3 | 0x8);
      return v.toString(16);
    });
  }

  // Adres düzenleme modunu başlat
  const handleEditAddress = (address: Address) => {
    setEditAddressId(address.id);
    setNewAddress({
      title: address.title,
      fullName: address.fullName,
      address: address.address,
      city: address.city,
      postalCode: address.postalCode,
      country: address.country,
      phone: address.phone,
      isDefault: address.isDefault
    });
    setOpenAddressFormDialog(true);
  };

  // Adres silme onay modalını aç
  const handleDeleteAddressConfirm = (addressId: string) => {
    setAddressToDelete(addressId);
    setIsDeleteDialogOpen(true);
  };

  // Adres sil
  const handleDeleteAddress = async () => {
    try {
      if (!user || !addressToDelete) return;
      
      setIsLoading(true);
      await updateProfile({ 
        addresses: addresses.filter(a => a.id !== addressToDelete) 
      });
      
      // Yerel durumu güncelle
      setAddresses(addresses.filter(a => a.id !== addressToDelete));
      setSuccess(t('profile.addressDeleted', { defaultValue: 'Adres başarıyla silindi' }));
      
      // Modal kapat
      setIsDeleteDialogOpen(false);
      setAddressToDelete(null);
    } catch (err) {
      console.error('Adres silinirken hata oluştu:', err);
      setError(t('profile.addressDeleteError', { defaultValue: 'Adres silinirken bir hata oluştu' }));
    } finally {
      setIsLoading(false);
    }
  };

  // Default adresi ayarla
  const handleSetDefaultAddress = async (addressId: string) => {
    try {
      if (!user) return;
      
      setIsLoading(true);
      
      // Adresleri güncelle - birini varsayılan yap
      const updatedAddresses = addresses.map(addr => ({
        ...addr,
        isDefault: addr.id === addressId
      }));
      
      await updateProfile({ addresses: updatedAddresses });
      
      // Yerel durumu güncelle
      setAddresses(updatedAddresses);
      setSuccess(t('profile.defaultAddressSet', { defaultValue: 'Varsayılan adres ayarlandı' }));
    } catch (err) {
      console.error('Varsayılan adres ayarlanırken hata oluştu:', err);
      setError(t('profile.defaultAddressError', { defaultValue: 'Varsayılan adres ayarlanırken bir hata oluştu' }));
    } finally {
      setIsLoading(false);
    }
  };

  const handleLogout = async () => {
    try {
      await logout();
      navigate('/login');
    } catch (err) {
      console.error('Çıkış yapılırken hata oluştu:', err);
      setError(t('profile.logoutError', { defaultValue: 'Çıkış yapılırken bir hata oluştu' }));
    }
  };

  const getStatusColor = (status: string) => {
    switch(status) {
      case 'delivered': return 'success';
      case 'processing': return 'info';
      case 'cancelled': return 'error';
      default: return 'default';
    }
  };

  // Amazon tarzı profil kartları
  const profileCards = [
    {
      title: t('profile.orders'),
      icon: <ShoppingBag sx={{ fontSize: 40, color: theme.palette.primary.main }} />,
      description: t('profile.ordersDescription', { defaultValue: 'Bir siparişi izleyin, iade edin, iptal edin, faturayı indirin veya tekrar satın alın.' }),
      link: '/orders',
      color: '#E3F2FD'
    },
    {
      title: t('profile.loginSecurity'),
      icon: <Security sx={{ fontSize: 40, color: theme.palette.primary.main }} />,
      description: t('profile.securityDescription', { defaultValue: 'Parola, e-posta ve cep telefonu numarasını yönetin' }),
      onClick: () => setOpenPasswordDialog(true),
      color: '#E8F5E9'
    },
    // Admin paneli kartı - sadece admin kullanıcılar için görünür
    ...(profile?.role === 'admin' ? [{
      title: t('profile.adminPanel.title'),
      icon: <AdminPanelSettings sx={{ fontSize: 40, color: theme.palette.primary.main }} />,
      description: t('profile.adminPanel.description'),
      link: '/admin',
      color: '#FFF3E0'
    }] : []),
    // Satıcı Hesabı kartı
    {
      title: t('profile.sellerAccount', { defaultValue: 'Satıcı Hesabı' }),
      icon: <Store sx={{ fontSize: 40, color: theme.palette.primary.main }} />,
      description: t('profile.sellerAccountDescription', { defaultValue: 'Satıcı hesabı başvurusu yapın veya mevcut satıcı hesabınızı yönetin.' }),
      link: '/seller-application',
      color: '#F3E5F5'
    },
    {
      title: t('profile.addresses'),
      icon: <LocationOn sx={{ fontSize: 40, color: theme.palette.primary.main }} />,
      description: t('profile.addressesDescription', { defaultValue: 'Varsayılan adresi düzenleyin, kaldırın veya ayarlayın.' }),
      onClick: () => handleOpenAddressList(),
      color: '#FFF3E0'
    },
    {
      title: t('profile.payments'),
      icon: <Payment sx={{ fontSize: 40, color: theme.palette.primary.main }} />,
      description: t('profile.paymentsDescription', { defaultValue: 'Ödeme yöntemlerini yönetin veya ekleyin ve işlemlerinizi görüntüleyin.' }),
      link: '#',
      color: '#E0F7FA'
    },
    {
      title: t('profile.messageCenter'),
      icon: <Message sx={{ fontSize: 40, color: theme.palette.primary.main }} />,
      description: t('profile.messageDescription', { defaultValue: "Amazon'dan, satıcılardan ve alıcılardan gelen mesajları görüntüleyin veya yanıtlayın." }),
      link: '#',
      color: '#E1F5FE'
    },
    {
      title: t('profile.contactUs'),
      icon: <Headset sx={{ fontSize: 40, color: theme.palette.primary.main }} />,
      description: t('profile.contactDescription', { defaultValue: 'Self servis seçeneklerine, yardım makalelerine göz atın veya bize ulaşın.' }),
      link: '#',
      color: '#F1F8E9'
    },
    {
      title: t('profile.lists'),
      icon: <FormatListBulleted sx={{ fontSize: 40, color: theme.palette.primary.main }} />,
      description: t('profile.listsDescription', { defaultValue: 'Listelerinizi görüntüleyin, değiştirin ve paylaşın veya yenilerini oluşturun' }),
      link: '#',
      color: '#FFFDE7'
    }
  ];

  // Ülke değişikliği için yeni fonksiyon
  const handleCountryChange = (event: SelectChangeEvent) => {
    setNewAddress({
      ...newAddress,
      country: event.target.value
    });
  };

  // Adres listesi modalını aç
  const handleOpenAddressList = () => {
    setOpenAddressDialog(true);
  };

  // Adres ekleme formunu aç
  const handleOpenAddForm = () => {
    setEditAddressId(null);
    setNewAddress({
      title: '',
      fullName: `${profile?.firstName || ''} ${profile?.lastName || ''}`,
      address: '',
      city: '',
      postalCode: '',
      country: 'Türkiye',
      phone: '',
      isDefault: false
    });
    setOpenAddressFormDialog(true);
  };

  // Kart yönlendirme ve tıklama işleyicisi
  const handleCardAction = (card: { onClick?: () => void; link?: string }) => {
    if (card.onClick) {
      card.onClick();
    } else if (card.link) {
      navigate(card.link);
    }
  };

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
            {t('profile.title', { defaultValue: 'Hesabım' })}
          </Typography>
          
          <Button
            variant="contained"
            color="primary"
            startIcon={<ExitToApp />}
            onClick={handleLogout}
            sx={{
              boxShadow: 2,
              '&:hover': {
                boxShadow: 4
              }
            }}
          >
            {t('nav.logout', { defaultValue: 'Çıkış Yap' })}
          </Button>
        </Box>

        {success && (
          <Alert severity="success" sx={{ mb: 2 }}>
            {success}
          </Alert>
        )}
        {error && (
          <Alert severity="error" sx={{ mb: 2 }}>
            {error}
          </Alert>
        )}

        <Grid container spacing={3}>
          {profileCards.map((card, index) => (
            <Grid item xs={12} sm={6} md={4} key={index}>
              <MotionCard
                whileHover={{ 
                  scale: 1.03,
                  boxShadow: '0 8px 16px rgba(0,0,0,0.1)'
                }}
                sx={{ 
                  height: '100%',
                  cursor: card.onClick || card.link ? 'pointer' : 'default',
                  backgroundColor: card.color || 'white',
                  borderRadius: 2,
                  overflow: 'hidden',
                  transition: 'all 0.3s ease'
                }}
                onClick={() => handleCardAction(card)}
              >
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
                </CardContent>
              </MotionCard>
            </Grid>
          ))}
        </Grid>
      </MotionBox>

      {/* Şifre Değiştirme Dialog */}
      <Dialog open={openPasswordDialog} onClose={() => setOpenPasswordDialog(false)} maxWidth="sm" fullWidth>
        <DialogTitle sx={{ bgcolor: theme.palette.primary.main, color: 'white' }}>
          {t('profile.changePassword', { defaultValue: 'Şifre Değiştir' })}
        </DialogTitle>
        <DialogContent>
          <Box component="form" onSubmit={handlePasswordSubmit} sx={{ mt: 2 }}>
            <Grid container spacing={2}>
              <Grid item xs={12}>
                <TextField
                  name="currentPassword"
                  label={t('profile.currentPassword', { defaultValue: 'Mevcut Şifre' })}
                  fullWidth
                  type="password"
                  value={passwordForm.currentPassword}
                  onChange={handlePasswordChange}
                  required
                  variant="outlined"
                />
              </Grid>
              <Grid item xs={12}>
                <TextField
                  name="newPassword"
                  label={t('profile.newPassword', { defaultValue: 'Yeni Şifre' })}
                  fullWidth
                  type="password"
                  value={passwordForm.newPassword}
                  onChange={handlePasswordChange}
                  required
                  variant="outlined"
                  helperText={t('profile.passwordRequirements', { defaultValue: 'Şifreniz en az 8 karakter uzunluğunda olmalıdır.' })}
                />
              </Grid>
              <Grid item xs={12}>
                <TextField
                  name="confirmPassword"
                  label={t('profile.confirmPassword', { defaultValue: 'Şifreyi Onayla' })}
                  fullWidth
                  type="password"
                  value={passwordForm.confirmPassword}
                  onChange={handlePasswordChange}
                  required
                  variant="outlined"
                />
              </Grid>
            </Grid>
          </Box>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setOpenPasswordDialog(false)}>
            {t('common.cancel', { defaultValue: 'İptal' })}
          </Button>
          <Button 
            onClick={handlePasswordSubmit} 
            variant="contained"
            sx={{
              bgcolor: theme.palette.primary.main,
              '&:hover': {
                bgcolor: theme.palette.primary.dark
              }
            }}
          >
            {t('common.save', { defaultValue: 'Kaydet' })}
          </Button>
        </DialogActions>
      </Dialog>

      {/* Adresler Listeleme Dialog */}
      <Dialog 
        open={openAddressDialog} 
        onClose={() => setOpenAddressDialog(false)} 
        maxWidth="md" 
        fullWidth
      >
        <DialogTitle sx={{ bgcolor: theme.palette.primary.main, color: 'white' }}>
          {t('profile.savedAddresses', { defaultValue: 'Kayıtlı Adresler' })}
        </DialogTitle>
        <DialogContent sx={{ py: 3 }}>
          {isLoading ? (
            <Box sx={{ display: 'flex', justifyContent: 'center', py: 4 }}>
              <CircularProgress />
            </Box>
          ) : addresses.length === 0 ? (
            <Box sx={{ textAlign: 'center', py: 4 }}>
              <Typography variant="body1" color="textSecondary">
                {t('profile.noAddresses', { defaultValue: 'Henüz kayıtlı adresiniz bulunmamaktadır.' })}
              </Typography>
              <Button
                variant="contained"
                startIcon={<Add />}
                onClick={handleOpenAddForm}
                sx={{ mt: 2 }}
              >
                {t('profile.addNewAddress', { defaultValue: 'Yeni Adres Ekle' })}
              </Button>
            </Box>
          ) : (
            <Grid container spacing={2}>
              {addresses.map((address) => (
                <Grid item xs={12} md={6} key={address.id}>
                  <Card variant="outlined" sx={{ 
                    position: 'relative',
                    borderColor: address.isDefault ? theme.palette.primary.main : 'divider',
                    borderWidth: address.isDefault ? 2 : 1,
                    height: '100%', // Tüm kartlar eşit yükseklikte
                    display: 'flex',
                    flexDirection: 'column'
                  }}>
                    {address.isDefault && (
                      <Chip
                        label={t('profile.defaultAddress', { defaultValue: 'Varsayılan' })}
                        color="primary"
                        size="small"
                        sx={{ 
                          position: 'absolute', 
                          top: 8, 
                          right: 8,
                          fontSize: '0.7rem'
                        }}
                      />
                    )}
                    <CardContent sx={{ 
                      pt: address.isDefault ? 4 : 2,
                      flexGrow: 1, // İçerik alanını genişlet
                      display: 'flex',
                      flexDirection: 'column',
                      justifyContent: 'space-between'
                    }}>
                      <Box>
                        <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
                          <Typography variant="subtitle1" sx={{ fontWeight: 'bold' }}>
                            {address.title}
                          </Typography>
                          <Box>
                            <IconButton 
                              size="small" 
                              onClick={() => handleEditAddress(address)}
                              sx={{ mr: 0.5 }}
                            >
                              <Edit fontSize="small" />
                            </IconButton>
                            <IconButton 
                              size="small"
                              onClick={() => handleDeleteAddressConfirm(address.id)}
                            >
                              <Delete fontSize="small" />
                            </IconButton>
                          </Box>
                        </Box>
                        <Typography variant="body2">
                          {address.fullName}
                        </Typography>
                        <Typography variant="body2">
                          {address.address}
                        </Typography>
                        <Typography variant="body2">
                          {address.city}, {address.postalCode}
                        </Typography>
                        <Typography variant="body2">
                          {address.country}
                        </Typography>
                        <Typography variant="body2" sx={{ mt: 1 }}>
                          {address.phone}
                        </Typography>
                      </Box>

                      {!address.isDefault && (
                        <Button
                          variant="outlined"
                          size="small"
                          onClick={() => handleSetDefaultAddress(address.id)}
                          sx={{ mt: 2, alignSelf: 'flex-start', fontSize: '0.7rem' }}
                        >
                          {t('profile.setAsDefault', { defaultValue: 'Varsayılan Yap' })}
                        </Button>
                      )}
                    </CardContent>
                  </Card>
                </Grid>
              ))}
              
              {/* Yeni Adres Ekleme Kartı */}
              <Grid item xs={12} md={6}>
                <Card 
                  variant="outlined" 
                  sx={{ 
                    height: '100%',
                    display: 'flex', 
                    alignItems: 'center', 
                    justifyContent: 'center',
                    cursor: 'pointer',
                    border: '2px dashed',
                    borderColor: 'divider',
                    bgcolor: 'rgba(0, 0, 0, 0.02)', // Saydam arkaplan
                    transition: 'all 0.3s ease',
                    '&:hover': {
                      bgcolor: 'rgba(0, 0, 0, 0.04)',
                      borderColor: theme.palette.primary.light
                    }
                  }}
                  onClick={handleOpenAddForm}
                >
                  <CardContent sx={{ textAlign: 'center' }}>
                    <Add sx={{ fontSize: 40, color: theme.palette.primary.main, mb: 1 }} />
                    <Typography variant="subtitle1" color="primary">
                      {t('profile.addNewAddress', { defaultValue: 'Yeni Adres Ekle' })}
                    </Typography>
                  </CardContent>
                </Card>
              </Grid>
            </Grid>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setOpenAddressDialog(false)}>
            {t('common.cancel', { defaultValue: 'Kapat' })}
          </Button>
        </DialogActions>
      </Dialog>

      {/* Adres Ekleme/Düzenleme Dialog */}
      <Dialog 
        open={openAddressFormDialog} 
        onClose={() => {
          setOpenAddressFormDialog(false);
          setEditAddressId(null);
          setNewAddress({
            title: '',
            fullName: '',
            address: '',
            city: '',
            postalCode: '',
            country: 'Türkiye',
            phone: '',
            isDefault: false
          });
        }} 
        maxWidth="sm" 
        fullWidth
      >
        <DialogTitle sx={{ 
          bgcolor: theme.palette.primary.main, 
          color: 'white',
          p: 1.5,
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          fontSize: '1rem'
        }}>
          <Typography variant="h6" sx={{ fontSize: '1rem', fontWeight: 'bold' }}>
            {editAddressId 
              ? t('profile.editAddress', { defaultValue: 'Adresi Düzenle' }) 
              : t('profile.newAddress', { defaultValue: 'Yeni Adres Ekle' })
            }
          </Typography>
          <IconButton 
            onClick={() => {
              setOpenAddressFormDialog(false);
              setEditAddressId(null);
              setNewAddress({
                title: '',
                fullName: '',
                address: '',
                city: '',
                postalCode: '',
                country: 'Türkiye',
                phone: '',
                isDefault: false
              });
            }} 
            size="small" 
            sx={{ color: 'white' }}
          >
            <Close fontSize="small" />
          </IconButton>
        </DialogTitle>
        <DialogContent sx={{ p: 2, pt: 2 }}>
          <Grid container spacing={1.5}>
            <Grid item xs={12} sm={6}>
              <TextField
                name="title"
                label={t('profile.addressTitle', { defaultValue: 'Adres Başlığı' })}
                fullWidth
                size="small"
                margin="dense"
                value={newAddress.title}
                onChange={handleAddressChange}
                placeholder={t('profile.addressTitlePlaceholder', { defaultValue: 'Ev, İş vb.' })}
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField
                name="fullName"
                label={t('profile.fullName', { defaultValue: 'Ad Soyad' })}
                fullWidth
                size="small"
                margin="dense"
                value={newAddress.fullName}
                onChange={handleAddressChange}
              />
            </Grid>
            <Grid item xs={12}>
              <TextField
                name="address"
                label={t('profile.addressLine', { defaultValue: 'Adres' })}
                fullWidth
                multiline
                rows={2}
                size="small"
                margin="dense"
                value={newAddress.address}
                onChange={handleAddressChange}
              />
            </Grid>
            <Grid item xs={6}>
              <TextField
                name="city"
                label={t('profile.city', { defaultValue: 'Şehir' })}
                fullWidth
                size="small"
                margin="dense"
                value={newAddress.city}
                onChange={handleAddressChange}
              />
            </Grid>
            <Grid item xs={6}>
              <TextField
                name="postalCode"
                label={t('profile.postalCode', { defaultValue: 'Posta Kodu' })}
                fullWidth
                size="small"
                margin="dense"
                value={newAddress.postalCode}
                onChange={handleAddressChange}
              />
            </Grid>
            <Grid item xs={12}>
              <FormControl fullWidth margin="dense" size="small">
                <InputLabel id="country-select-label">{t('profile.country', { defaultValue: 'Ülke' })}</InputLabel>
                <Select
                  labelId="country-select-label"
                  id="country-select"
                  name="country"
                  value={newAddress.country}
                  label={t('profile.country', { defaultValue: 'Ülke' })}
                  onChange={handleCountryChange}
                >
                  {countries.map((country) => (
                    <MenuItem key={country} value={country}>
                      {t(`profile.countries.${country}`, { defaultValue: country })}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Grid>
            <Grid item xs={12}>
              <TextField
                name="phone"
                label={t('profile.phone', { defaultValue: 'Telefon' })}
                fullWidth
                size="small"
                margin="dense"
                value={newAddress.phone}
                onChange={handleAddressChange}
              />
            </Grid>
            <Grid item xs={12}>
              <FormControlLabel
                control={
                  <Checkbox
                    checked={newAddress.isDefault}
                    onChange={(e) => setNewAddress({...newAddress, isDefault: e.target.checked})}
                    name="isDefault"
                    size="small"
                  />
                }
                label={
                  <Typography variant="body2" sx={{ fontSize: '0.85rem' }}>
                    {t('profile.setAsDefault', { defaultValue: 'Bu adresi varsayılan olarak ayarla' })}
                  </Typography>
                }
                sx={{ mt: 0.5 }}
              />
            </Grid>
          </Grid>
        </DialogContent>
        <DialogActions sx={{ p: 1.5, pt: 0.5 }}>
          <Button 
            onClick={() => {
              setOpenAddressFormDialog(false);
              setEditAddressId(null);
              setNewAddress({
                title: '',
                fullName: '',
                address: '',
                city: '',
                postalCode: '',
                country: 'Türkiye',
                phone: '',
                isDefault: false
              });
            }}
            color="inherit"
            size="small"
            sx={{ mr: 1, fontSize: '0.8rem' }}
          >
            {t('common.cancel', { defaultValue: 'İptal' })}
          </Button>
          <Button 
            onClick={() => {
              handleAddAddress();
              // Adres başarıyla eklendiğinde form modalını kapat ve liste modalını göster
              if (!error) {
                setOpenAddressFormDialog(false);
              }
            }} 
            variant="contained"
            color="primary"
            size="small"
            sx={{ fontSize: '0.8rem' }}
            disabled={isLoading}
          >
            {isLoading ? (
              <CircularProgress size={24} />
            ) : (
              t('common.save', { defaultValue: 'Kaydet' })
            )}
          </Button>
        </DialogActions>
      </Dialog>

      {/* Adres Silme Onay Dialog */}
      <Dialog
        open={isDeleteDialogOpen}
        onClose={() => setIsDeleteDialogOpen(false)}
      >
        <DialogTitle>
          {t('profile.deleteAddressTitle', { defaultValue: 'Adresi Sil' })}
        </DialogTitle>
        <DialogContent>
          <Typography>
            {t('profile.deleteAddressConfirm', { defaultValue: 'Bu adresi silmek istediğinizden emin misiniz? Bu işlem geri alınamaz.' })}
          </Typography>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setIsDeleteDialogOpen(false)}>
            {t('common.cancel', { defaultValue: 'İptal' })}
          </Button>
          <Button 
            onClick={handleDeleteAddress} 
            color="error"
            disabled={isLoading}
          >
            {isLoading ? (
              <CircularProgress size={24} />
            ) : (
              t('common.delete', { defaultValue: 'Sil' })
            )}
          </Button>
        </DialogActions>
      </Dialog>
    </Container>
  );
}

export default Profile; 