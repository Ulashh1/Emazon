import React, { useState, useEffect } from 'react';
import { Button, Box, Typography, Dialog, DialogTitle, DialogContent, DialogActions, Card, CardContent, Grid, IconButton, Chip, useTheme, TextField, MenuItem, FormControlLabel, Checkbox, FormControl, InputLabel, Select, SelectChangeEvent } from '@mui/material';
import { LocationOn, Edit, Delete, Add, Close } from '@mui/icons-material';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router-dom';
import { Address } from '../../services/authService';
import { useAuth } from '../../contexts/AuthContext';

// Basit bir UUID oluşturucu
function generateUUID(): string {
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function(c) {
    const r = Math.random() * 16 | 0;
    const v = c === 'x' ? r : (r & 0x3 | 0x8);
    return v.toString(16);
  });
}

interface AddressButtonProps {
  defaultAddress: Address | null;
}

const AddressButton: React.FC<AddressButtonProps> = ({ defaultAddress }) => {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const theme = useTheme();
  const { profile, updateProfile } = useAuth();
  const [openAddressDialog, setOpenAddressDialog] = useState(false);
  const [openAddressFormDialog, setOpenAddressFormDialog] = useState(false);
  const [selectedAddress, setSelectedAddress] = useState<Address | null>(defaultAddress);
  const [isLoading, setIsLoading] = useState(false);
  
  // defaultAddress prop'u değiştiğinde selectedAddress'i güncelle
  useEffect(() => {
    setSelectedAddress(defaultAddress);
  }, [defaultAddress]);
  
  // Yeni adres için state
  const [newAddress, setNewAddress] = useState<Omit<Address, 'id'>>({
    title: '',
    fullName: profile?.firstName && profile?.lastName ? `${profile.firstName} ${profile.lastName}` : '',
    address: '',
    city: '',
    postalCode: '',
    country: 'Türkiye',
    phone: '',
    isDefault: false
  });

  // Adres gösterilecek metni oluştur
  const getAddressText = () => {
    if (!selectedAddress) {
      return t('nav.delivery.placeholder', { defaultValue: 'Adres giriniz' });
    }
    
    if (selectedAddress.city) {
      return `${selectedAddress.city}, ${selectedAddress.postalCode || ''}`;
    }
    
    return selectedAddress.address.length > 20 
      ? `${selectedAddress.address.substring(0, 20)}...` 
      : selectedAddress.address;
  };
  
  // Adresin ilk satırını al
  const addressText = getAddressText();
  const isDefaultText = !selectedAddress;

  // Adres seçme işlemi
  const handleSelectAddress = async (address: Address) => {
    setSelectedAddress(address);
    
    // Eğer seçilen adres varsayılan değilse ve kullanıcı profili varsa
    if (!address.isDefault && profile && profile.addresses) {
      try {
        // Tüm adreslerin kopyasını oluştur
        const updatedAddresses = [...profile.addresses];
        
        // Seçilen adresi varsayılan yap
        updatedAddresses.forEach(addr => {
          if (addr.id === address.id) {
            addr.isDefault = true;
          } else {
            addr.isDefault = false;
          }
        });
        
        // Profili güncelle
        await updateProfile({ addresses: updatedAddresses });
      } catch (error) {
        console.error('Adres güncellenirken bir hata oluştu', error);
      }
    }
    
    // Dialog'u kapat
    setOpenAddressDialog(false);
  };

  // Profil sayfasına yönlendir
  const goToProfile = () => {
    navigate('/profile');
    setOpenAddressDialog(false);
  };

  // Adres form diyaloğunu aç
  const handleOpenAddressForm = () => {
    setOpenAddressDialog(false);
    setNewAddress({
      title: '',
      fullName: profile?.firstName && profile?.lastName ? `${profile.firstName} ${profile.lastName}` : '',
      address: '',
      city: '',
      postalCode: '',
      country: 'Türkiye',
      phone: '',
      isDefault: false
    });
    setOpenAddressFormDialog(true);
  };

  // Form alanı değişikliklerini izle
  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value, type, checked } = e.target;
    setNewAddress({
      ...newAddress,
      [name]: type === 'checkbox' ? checked : value
    });
  };

  // Ülke değişikliği için
  const handleCountryChange = (event: SelectChangeEvent) => {
    setNewAddress({
      ...newAddress,
      country: event.target.value
    });
  };

  // Form gönderme
  const handleSubmitAddress = async () => {
    if (!profile) return;
    
    try {
      setIsLoading(true);
      
      // Yeni adres ekle
      const newId = generateUUID(); // UUID oluştur
      const addressToAdd: Address = {
        ...newAddress,
        id: newId
      };
      
      // Eğer varsayılan adres ise veya ilk adres ise, tüm adreslerin varsayılan durumunu kaldır
      const updatedAddresses = profile.addresses ? [...profile.addresses] : [];
      
      if (newAddress.isDefault || updatedAddresses.length === 0) {
        updatedAddresses.forEach(addr => {
          addr.isDefault = false;
        });
        addressToAdd.isDefault = true;
      }
      
      updatedAddresses.push(addressToAdd);
      
      await updateProfile({ addresses: updatedAddresses });
      
      // Eğer varsayılan adres ise veya ilk adres ise, seçili adres olarak ata
      if (addressToAdd.isDefault || updatedAddresses.length === 1) {
        setSelectedAddress(addressToAdd);
      }
      
      // Formu kapat
      setOpenAddressFormDialog(false);
      setIsLoading(false);
    } catch (error) {
      console.error('Adres eklenirken bir hata oluştu', error);
      setIsLoading(false);
    }
  };

  // Ülkeler listesi
  const countries = [
    'Türkiye', 'Amerika Birleşik Devletleri', 'Almanya', 'İngiltere', 'Fransa', 
    'İtalya', 'İspanya', 'Rusya', 'Çin', 'Japonya', 'Güney Kore', 'Hindistan',
    'Brezilya', 'Kanada', 'Avustralya', 'Yeni Zelanda', 'Meksika', 'Arjantin',
    'Belçika', 'Hollanda', 'Portekiz', 'İsviçre', 'Avusturya', 'İsveç', 'Norveç',
    'Danimarka', 'Finlandiya', 'Yunanistan', 'Polonya', 'Çek Cumhuriyeti',
    'Macaristan', 'Romanya', 'Bulgaristan', 'Ukrayna', 'İrlanda', 'İzlanda'
  ];

  return (
    <>
      <Button
        onClick={() => setOpenAddressDialog(true)}
        startIcon={<LocationOn sx={{ fontSize: 20, mr: 0.5 }} />}
        sx={{
          color: 'white',
          textTransform: 'none',
          minWidth: 'auto',
          height: '100%',
          padding: '6px 12px',
          borderRadius: 0,
          position: 'relative',
          '&::after': {
            content: '""',
            position: 'absolute',
            width: '0%',
            height: '2px',
            bottom: 0,
            left: '50%',
            transform: 'translateX(-50%)',
            backgroundColor: 'white',
            transition: 'width 0.2s ease',
          },
          '&:hover': {
            backgroundColor: 'transparent',
          },
          '&:hover::after': {
            width: '100%',
          },
        }}
      >
        <Box>
          <Typography 
            variant="caption" 
            sx={{
              display: 'block',
              fontSize: '0.7rem',
              lineHeight: 1.2,
              opacity: 0.85,
              textAlign: 'left',
              mb: '2px'
            }}
          >
            {selectedAddress?.title || t('nav.delivery.title')}
          </Typography>
          <Typography 
            sx={{
              fontSize: '0.8rem',
              lineHeight: 1.2,
              maxWidth: 130,
              whiteSpace: 'nowrap',
              overflow: 'hidden',
              textOverflow: 'ellipsis',
              textAlign: 'left',
              fontWeight: 500,
              opacity: isDefaultText ? 0.85 : 1
            }}
          >
            {addressText}
          </Typography>
        </Box>
      </Button>

      {/* Adres Seçme Dialog */}
      <Dialog
        open={openAddressDialog}
        onClose={() => setOpenAddressDialog(false)}
        maxWidth="sm"
        fullWidth
      >
        <DialogTitle sx={{ 
          display: 'flex', 
          justifyContent: 'space-between',
          alignItems: 'center',
          borderBottom: '1px solid',
          borderColor: 'divider',
          pb: 1,
          fontSize: '1.1rem'
        }}>
          <Typography variant="h6" sx={{ fontSize: '1.1rem' }}>
            {t('profile.selectAddress', { defaultValue: 'Teslimat Adresi Seçin' })}
          </Typography>
          <IconButton onClick={() => setOpenAddressDialog(false)} size="small">
            <Close />
          </IconButton>
        </DialogTitle>
        <DialogContent sx={{ py: 2 }}>
          {(!profile?.addresses || profile.addresses.length === 0) ? (
            <Box sx={{ textAlign: 'center', py: 3 }}>
              <Typography variant="body2" sx={{ mb: 2 }}>
                {t('profile.noAddresses', { defaultValue: 'Henüz kayıtlı adresiniz bulunmamaktadır.' })}
              </Typography>
              <Button 
                variant="contained" 
                color="primary"
                onClick={handleOpenAddressForm}
                startIcon={<Add />}
                size="small"
              >
                {t('profile.addNewAddress', { defaultValue: 'Yeni Adres Ekle' })}
              </Button>
            </Box>
          ) : (
            <Grid container spacing={1.5}>
              {profile.addresses.map((address) => (
                <Grid item xs={12} key={address.id}>
                  <Card 
                    variant="outlined" 
                    sx={{ 
                      position: 'relative',
                      borderColor: selectedAddress?.id === address.id ? theme.palette.primary.main : 'divider',
                      borderWidth: selectedAddress?.id === address.id ? 2 : 1,
                      cursor: 'pointer',
                      transition: 'all 0.2s ease',
                      '&:hover': {
                        borderColor: theme.palette.primary.main,
                        boxShadow: '0 2px 4px rgba(0,0,0,0.08)'
                      }
                    }}
                    onClick={() => handleSelectAddress(address)}
                  >
                    {address.isDefault && (
                      <Chip
                        label={t('profile.defaultAddress', { defaultValue: 'Varsayılan' })}
                        color="primary"
                        size="small"
                        sx={{ 
                          position: 'absolute', 
                          top: 8, 
                          right: 8,
                          fontSize: '0.65rem',
                          height: '20px'
                        }}
                      />
                    )}
                    <CardContent sx={{ 
                      padding: '12px 16px !important', // important kullanarak MUI'nin son child'a padding verme özelliğini eziyoruz
                      '&:last-child': { 
                        paddingBottom: '12px'
                      }
                    }}>
                      <Box>
                        <Typography variant="subtitle2" sx={{ fontWeight: 'bold', fontSize: '0.85rem' }}>
                          {address.title}
                        </Typography>
                        <Typography variant="body2" sx={{ fontSize: '0.8rem', color: 'text.secondary' }}>
                          {address.fullName}
                        </Typography>
                        <Typography variant="body2" sx={{ fontSize: '0.8rem' }}>
                          {address.address} • {address.city}, {address.postalCode}
                        </Typography>
                        <Typography variant="body2" sx={{ fontSize: '0.8rem', color: 'text.secondary' }}>
                          {address.phone}
                        </Typography>
                      </Box>
                    </CardContent>
                  </Card>
                </Grid>
              ))}
              
              {/* Yeni Adres Ekleme Kartı */}
              <Grid item xs={12}>
                <Card 
                  variant="outlined" 
                  sx={{ 
                    display: 'flex', 
                    alignItems: 'center', 
                    justifyContent: 'center',
                    cursor: 'pointer',
                    border: '1px dashed',
                    borderColor: 'divider',
                    bgcolor: 'rgba(0, 0, 0, 0.02)',
                    transition: 'all 0.3s ease',
                    padding: '8px 0',
                    '&:hover': {
                      bgcolor: 'rgba(0, 0, 0, 0.04)',
                      borderColor: theme.palette.primary.light
                    }
                  }}
                  onClick={handleOpenAddressForm}
                >
                  <Add sx={{ fontSize: 18, color: theme.palette.primary.main, mr: 1 }} />
                  <Typography variant="body2" color="primary" sx={{ fontSize: '0.85rem' }}>
                    {t('profile.addNewAddress', { defaultValue: 'Yeni Adres Ekle' })}
                  </Typography>
                </Card>
              </Grid>
            </Grid>
          )}
        </DialogContent>
        <DialogActions sx={{ p: 1.5, pt: 0.5 }}>
          <Button onClick={() => setOpenAddressDialog(false)} size="small">
            {t('common.cancel', { defaultValue: 'Kapat' })}
          </Button>
        </DialogActions>
      </Dialog>

      {/* Adres Ekleme Formu Dialog */}
      <Dialog
        open={openAddressFormDialog}
        onClose={() => setOpenAddressFormDialog(false)}
        maxWidth="sm"
        fullWidth
      >
        <DialogTitle sx={{ 
          bgcolor: 'primary.main', 
          color: 'white',
          p: 1.5,
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          fontSize: '1rem'
        }}>
          <Typography variant="h6" sx={{ fontSize: '1rem', fontWeight: 'bold' }}>
            {t('profile.newAddress', { defaultValue: 'Yeni Adres Ekle' })}
          </Typography>
          <IconButton 
            onClick={() => setOpenAddressFormDialog(false)} 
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
                label={t('profile.addressTitle', { defaultValue: 'Adres Başlığı' })}
                placeholder={t('profile.addressTitlePlaceholder', { defaultValue: 'Ev, İş vb.' })}
                fullWidth
                size="small"
                margin="dense"
                name="title"
                value={newAddress.title}
                onChange={handleInputChange}
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField
                label={t('profile.fullName', { defaultValue: 'Ad Soyad' })}
                fullWidth
                size="small"
                margin="dense"
                name="fullName"
                value={newAddress.fullName}
                onChange={handleInputChange}
              />
            </Grid>
            <Grid item xs={12}>
              <TextField
                label={t('profile.addressLine', { defaultValue: 'Adres' })}
                fullWidth
                multiline
                rows={2}
                size="small"
                margin="dense"
                name="address"
                value={newAddress.address}
                onChange={handleInputChange}
              />
            </Grid>
            <Grid item xs={6}>
              <TextField
                label={t('profile.city', { defaultValue: 'Şehir' })}
                fullWidth
                size="small"
                margin="dense"
                name="city"
                value={newAddress.city}
                onChange={handleInputChange}
              />
            </Grid>
            <Grid item xs={6}>
              <TextField
                label={t('profile.postalCode', { defaultValue: 'Posta Kodu' })}
                fullWidth
                size="small"
                margin="dense"
                name="postalCode"
                value={newAddress.postalCode}
                onChange={handleInputChange}
              />
            </Grid>
            <Grid item xs={12}>
              <FormControl fullWidth margin="dense" size="small">
                <InputLabel>{t('profile.country', { defaultValue: 'Ülke' })}</InputLabel>
                <Select
                  value={newAddress.country}
                  onChange={handleCountryChange}
                  label={t('profile.country', { defaultValue: 'Ülke' })}
                  name="country"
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
                label={t('profile.phone', { defaultValue: 'Telefon' })}
                fullWidth
                size="small"
                margin="dense"
                name="phone"
                value={newAddress.phone}
                onChange={handleInputChange}
              />
            </Grid>
            <Grid item xs={12}>
              <FormControlLabel
                control={
                  <Checkbox 
                    checked={newAddress.isDefault} 
                    onChange={handleInputChange} 
                    name="isDefault" 
                    size="small"
                  />
                }
                label={
                  <Typography variant="body2" sx={{ fontSize: '0.85rem' }}>
                    {t('profile.setAsDefault', { defaultValue: 'Varsayılan Yap' })}
                  </Typography>
                }
                sx={{ mt: 0.5 }}
              />
            </Grid>
          </Grid>
        </DialogContent>
        <DialogActions sx={{ p: 1.5, pt: 0.5 }}>
          <Button 
            onClick={() => setOpenAddressFormDialog(false)} 
            color="inherit"
            size="small"
            sx={{ mr: 1, fontSize: '0.8rem' }}
            disabled={isLoading}
          >
            {t('common.cancel', { defaultValue: 'İPTAL' })}
          </Button>
          <Button 
            onClick={handleSubmitAddress} 
            variant="contained" 
            color="primary"
            size="small"
            sx={{ fontSize: '0.8rem' }}
            disabled={isLoading}
          >
            {t('common.save', { defaultValue: 'KAYDET' })}
          </Button>
        </DialogActions>
      </Dialog>
    </>
  );
};

export default AddressButton;