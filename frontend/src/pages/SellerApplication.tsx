import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Container,
  Typography,
  Box,
  Stepper,
  Step,
  StepLabel,
  Button,
  Paper,
  Grid,
  TextField,
  FormControlLabel,
  RadioGroup,
  Radio,
  FormControl,
  FormLabel,
  MenuItem,
  InputLabel,
  Select,
  Alert,
  Checkbox,
  CircularProgress,
  Divider,
  useTheme
} from '@mui/material';
import {
  AccountCircle,
  Business,
  Phone,
  Email,
  Home,
  LocationOn,
  AccountBalance,
  Category,
  CloudUpload,
  Check,
  NavigateNext,
  NavigateBefore,
  Save
} from '@mui/icons-material';
import { useTranslation } from 'react-i18next';
import { motion } from 'framer-motion';
import { useAuth } from '../contexts/AuthContext';
import { doc, setDoc, collection, addDoc, serverTimestamp } from 'firebase/firestore';
import { ref, uploadBytes, getDownloadURL } from 'firebase/storage';
import { db, storage } from '../config/firebase';

// Motion bileşenleri
const MotionBox = motion(Box);
const MotionPaper = motion(Paper);

// Adımların başlıkları
const steps = [
  'Kişisel ve Şirket Bilgileri',
  'İletişim Bilgileri',
  'Adres Bilgileri',
  'Banka ve Ödeme Bilgileri',
  'Ürün ve Kategori Bilgileri',
  'Belge Yükleme'
];

// Ürün kategorileri
const productCategories = [
  'Elektronik',
  'Giyim',
  'Ev & Yaşam',
  'Kozmetik',
  'Kitap & Kırtasiye',
  'Spor',
  'Oyuncak & Hobi',
  'Gıda',
  'Otomotiv',
  'Aksesuar',
  'Diğer'
];

export default function SellerApplication() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const theme = useTheme();
  const { user } = useAuth();
  
  // Mevcut adım durumu
  const [activeStep, setActiveStep] = useState(0);
  // Yükleme durumu
  const [loading, setLoading] = useState(false);
  // Hata durumu
  const [error, setError] = useState<string | null>(null);
  // Başarı durumu
  const [success, setSuccess] = useState<string | null>(null);
  
  // Form verilerini saklamak için state
  const [formData, setFormData] = useState({
    // Adım 1: Kişisel Bilgiler
    accountType: 'individual',
    fullNameOrCompanyName: '',
    taxIdOrNationalId: '',
    
    // Adım 2: İletişim Bilgileri
    phoneNumber: '',
    email: '',
    storeName: '',
    
    // Adım 3: Adres Bilgileri
    billingAddress: '',
    businessAddress: '',
    shippingAddress: '',
    useBusinessAddressForShipping: false,
    
    // Adım 4: Banka ve Ödeme Bilgileri
    bankName: '',
    ibanNumber: '',
    accountHolderName: '',
    swiftCode: '',
    
    // Adım 5: Ürün ve Kategori Bilgileri
    selectedCategories: [] as string[],
    productDescription: '',
    estimatedSalesVolume: '',
    hasTrademark: false,
    hasAuthorizedSellerCertificate: false,
    
    // Adım 6: Belge Yükleme
    idCardFront: null as File | null,
    idCardBack: null as File | null,
    invoiceImage: null as File | null,
    
    // Sözleşme Onayları
    agreeSeller: false,
    agreePrivacy: false,
    agreeFees: false
  });
  
  // Form dosyalarını saklamak için state
  const [files, setFiles] = useState({
    idCardFront: null as File | null,
    idCardBack: null as File | null,
    invoiceImage: null as File | null,
    trademarkDocument: null as File | null,
    authorizedSellerDocument: null as File | null
  });
  
  // Dosya önizlemeleri
  const [previews, setPreviews] = useState({
    idCardFront: '',
    idCardBack: '',
    invoiceImage: '',
    trademarkDocument: '',
    authorizedSellerDocument: ''
  });

  // Kullanıcı giriş yapmamışsa profile yönlendir
  useEffect(() => {
    if (!user) {
      navigate('/login', { state: { from: '/seller-application' } });
    }
  }, [user, navigate]);

  // Dosya önizleme oluşturma
  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>, fieldName: keyof typeof files) => {
    if (event.target.files && event.target.files.length > 0) {
      const file = event.target.files[0];
      setFiles(prev => ({ ...prev, [fieldName]: file }));
      
      // Dosyanın önizlemesini göster
      const reader = new FileReader();
      reader.onload = (e) => {
        const target = e.target;
        if (target && typeof target.result === 'string') {
          setPreviews(prev => ({ ...prev, [fieldName]: target.result }));
        }
      };
      reader.readAsDataURL(file);
    }
  };

  // Form değişikliklerini takip etme
  const handleChange = (event: React.ChangeEvent<HTMLInputElement | { name?: string; value: unknown }>) => {
    const { name, value } = event.target;
    if (name) {
      setFormData(prev => ({ ...prev, [name]: value }));
    }
  };

  // Checkbox değişikliklerini takip etme
  const handleCheckboxChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const { name, checked } = event.target;
    setFormData(prev => ({ ...prev, [name]: checked }));
    
    // Eğer gönderi adresi iş adresi ile aynı olarak işaretlendiyse
    if (name === 'useBusinessAddressForShipping' && checked) {
      setFormData(prev => ({ ...prev, shippingAddress: prev.businessAddress }));
    }
  };

  // Çoklu seçim için
  const handleMultiSelectChange = (event: React.ChangeEvent<{ value: unknown }>) => {
    setFormData(prev => ({ 
      ...prev, 
      selectedCategories: event.target.value as string[] 
    }));
  };

  // Sonraki adıma geçme
  const handleNext = () => {
    setActiveStep(prevActiveStep => prevActiveStep + 1);
  };

  // Önceki adıma dönme
  const handleBack = () => {
    setActiveStep(prevActiveStep => prevActiveStep - 1);
  };

  // Dosya yükleme fonksiyonu - artık Firebase Storage yerine base64 string olarak Firestore'a kaydediyoruz
  const uploadFile = async (file: File, path: string): Promise<string> => {
    if (!file) return '';
    try {
      if (!user) throw new Error('Kullanıcı oturum açmış olmalıdır');
      
      // Dosyayı base64'e dönüştür
      return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.readAsDataURL(file);
        reader.onload = () => {
          // FileReader result tipini kontrol et ve string olarak döndür
          if (typeof reader.result === 'string') {
            // base64 string olarak dosyayı döndür - Firestore'a kaydedilecek
            resolve(reader.result);
          } else {
            reject(new Error('Dosya base64 formatına dönüştürülemedi'));
          }
        };
        reader.onerror = (error) => {
          reject(error);
        };
      });
    } catch (error) {
      console.error('Dosya dönüştürme hatası:', error);
      throw error;
    }
  };

  // PDF oluşturma fonksiyonu (gerçek uygulamada sunucu tarafında yapılmalı)
  const createPDF = async (): Promise<string> => {
    // Normalde sunucu tarafında yapılacak işlem
    // Şimdilik Firebase'e yüklenen dosyaların URL'lerini döndürüyoruz
    return "PDF oluşturuldu ve depolandı";
  };

  // Başvuru gönderme işlemi
  const handleSubmit = async () => {
    try {
      setLoading(true);
      setError('');
      
      if (!user) {
        setError(t('errors.notLoggedIn', { defaultValue: 'Bu işlem için giriş yapmanız gerekmektedir' }));
        navigate('/login', { state: { from: '/seller-application' } });
        return;
      }

      // Form validation kontrolü
      if (!formData.fullNameOrCompanyName || 
          !formData.taxIdOrNationalId || 
          !formData.phoneNumber || 
          !formData.email || 
          !formData.storeName ||
          !formData.billingAddress || 
          !formData.businessAddress ||
          !formData.bankName || 
          !formData.ibanNumber || 
          !formData.accountHolderName ||
          formData.selectedCategories.length === 0 ||
          !files.idCardFront || 
          !files.idCardBack || 
          !files.invoiceImage ||
          !formData.agreeSeller || 
          !formData.agreePrivacy || 
          !formData.agreeFees) {
        setError(t('errors.requiredFields', { defaultValue: 'Lütfen tüm zorunlu alanları doldurun' }));
        return;
      }

      // Dosyaları base64 olarak dönüştür
      setLoading(true);
      console.log('Dosyalar base64 formatına dönüştürülüyor...');
      
      // Dosyaları base64 stringler olarak kaydet
      const fileBase64Data: Record<string, string> = {};
      for (const [key, file] of Object.entries(files)) {
        if (file) {
          console.log(`${key} dosyası dönüştürülüyor...`);
          fileBase64Data[key] = await uploadFile(file, key);
          console.log(`${key} dosyası başarıyla dönüştürüldü.`);
        }
      }
      
      // Dosya meta verileri (boyut, tür vb.)
      const fileMetadata: Record<string, { name: string, type: string, size: number }> = {};
      for (const [key, file] of Object.entries(files)) {
        if (file) {
          fileMetadata[key] = {
            name: file.name,
            type: file.type,
            size: file.size
          };
        }
      }
      
      console.log('Tüm dosyalar dönüştürüldü, başvuru kaydediliyor...');
      
      // Başvuru PDF'i oluştur (sadece placeholder)
      const applicationPdfUrl = "Başvuru kaydedildi";

      // Firestore'a başvuru verisini kaydet
      const applicationData = {
        userId: user.uid,
        email: user.email || formData.email,
        applicationDate: serverTimestamp(),
        status: 'pending',
        personalInfo: {
          accountType: formData.accountType,
          fullNameOrCompanyName: formData.fullNameOrCompanyName,
          taxIdOrNationalId: formData.taxIdOrNationalId
        },
        contactInfo: {
          phoneNumber: formData.phoneNumber,
          email: formData.email,
          storeName: formData.storeName
        },
        addressInfo: {
          billingAddress: formData.billingAddress,
          businessAddress: formData.businessAddress
        },
        bankInfo: {
          bankName: formData.bankName,
          ibanNumber: formData.ibanNumber,
          accountHolderName: formData.accountHolderName,
          swiftCode: formData.swiftCode
        },
        productInfo: {
          selectedCategories: formData.selectedCategories,
          productDescription: formData.productDescription,
          estimatedSalesVolume: formData.estimatedSalesVolume,
          hasTrademark: formData.hasTrademark,
          hasAuthorizedSellerCertificate: formData.hasAuthorizedSellerCertificate
        },
        // Şimdi dosyaları base64 olarak saklıyoruz
        documents: {
          fileBase64Data,
          fileMetadata
        },
        agreements: {
          agreeSeller: formData.agreeSeller,
          agreePrivacy: formData.agreePrivacy,
          agreeFees: formData.agreeFees
        },
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      };

      const applicationRef = doc(collection(db, 'sellerApplications'));
      
      try {
        console.log('Başvuru Firestore\'a kaydediliyor...');
        await setDoc(applicationRef, applicationData);
        console.log('Başvuru başarıyla kaydedildi!');
        
        // Başarılı mesajı göster ve profile yönlendir
        setSuccess(t('sellerApplication.successMessage', { defaultValue: 'Başvurunuz başarıyla alındı! İnceleme sonucunda size email ile bilgi verilecektir.' }));
        
        // 3 saniye sonra profile sayfasına yönlendir
        setTimeout(() => {
          navigate('/profile');
        }, 3000);
      } catch (firestoreError) {
        console.error('Firestore kayıt hatası:', firestoreError);
        
        // Firestore hatası durumunda, daha küçük parçalar halinde kaydetmeyi dene
        try {
          console.log('Alternatif kayıt yöntemi deneniyor...');
          
          // Dosya verilerini hariç tutarak önce temel verileri kaydet
          const basicData = { 
            userId: applicationData.userId,
            email: applicationData.email,
            applicationDate: applicationData.applicationDate,
            status: applicationData.status,
            personalInfo: applicationData.personalInfo,
            contactInfo: applicationData.contactInfo,
            addressInfo: applicationData.addressInfo,
            bankInfo: applicationData.bankInfo,
            productInfo: applicationData.productInfo,
            agreements: applicationData.agreements,
            createdAt: applicationData.createdAt,
            updatedAt: applicationData.updatedAt
          };
          
          await setDoc(applicationRef, basicData);
          console.log('Temel veriler kaydedildi, şimdi dosyalar kaydediliyor...');
          
          // Dosya verilerini ayrı bir alt koleksiyona kaydet
          const documentsRef = doc(collection(db, `sellerApplications/${applicationRef.id}/documents`), 'files');
          await setDoc(documentsRef, { 
            fileMetadata: applicationData.documents.fileMetadata,
            updatedAt: new Date().toISOString()
          });
          
          // Her dosyayı ayrı bir belge olarak kaydet
          for (const [key, base64Data] of Object.entries(applicationData.documents.fileBase64Data)) {
            const fileRef = doc(collection(db, `sellerApplications/${applicationRef.id}/documents`), key);
            await setDoc(fileRef, { 
              data: base64Data,
              metadata: applicationData.documents.fileMetadata[key],
              updatedAt: new Date().toISOString()
            });
            console.log(`${key} dosyası başarıyla kaydedildi.`);
          }
          
          console.log('Tüm veriler başarıyla kaydedildi!');
          
          // Başarılı mesajı göster ve profile yönlendir
          setSuccess(t('sellerApplication.successMessage', { defaultValue: 'Başvurunuz başarıyla alındı! İnceleme sonucunda size email ile bilgi verilecektir.' }));
          
          // 3 saniye sonra profile sayfasına yönlendir
          setTimeout(() => {
            navigate('/profile');
          }, 3000);
        } catch (alternativeError) {
          console.error('Alternatif kayıt yöntemi hatası:', alternativeError);
          setError(t('errors.submissionFailed', { defaultValue: 'Başvuru gönderilirken bir hata oluştu. Lütfen daha sonra tekrar deneyin.' }));
        }
      }
    } catch (error) {
      console.error('Başvuru gönderme hatası:', error);
      setError(t('errors.submissionFailed', { defaultValue: 'Başvuru gönderilirken bir hata oluştu. Lütfen daha sonra tekrar deneyin.' }));
    } finally {
      setLoading(false);
    }
  };

  // Form içeriği adımlara göre render edilir
  const getStepContent = (step: number) => {
    switch (step) {
      case 0:
        return (
          <Grid container spacing={3}>
            <Grid item xs={12}>
              <FormControl component="fieldset">
                <FormLabel component="legend">Hesap Türü</FormLabel>
                <RadioGroup
                  row
                  name="accountType"
                  value={formData.accountType}
                  onChange={handleChange}
                >
                  <FormControlLabel 
                    value="individual" 
                    control={<Radio />} 
                    label="Bireysel" 
                  />
                  <FormControlLabel 
                    value="company" 
                    control={<Radio />} 
                    label="Şirket" 
                  />
                </RadioGroup>
              </FormControl>
            </Grid>
            
            <Grid item xs={12}>
              <TextField
                required
                fullWidth
                label={formData.accountType === 'individual' ? 'Ad Soyad' : 'Şirket Adı'}
                name="fullNameOrCompanyName"
                value={formData.fullNameOrCompanyName}
                onChange={handleChange}
                InputProps={{
                  startAdornment: formData.accountType === 'individual' ? 
                    <AccountCircle color="primary" sx={{ mr: 1 }} /> : 
                    <Business color="primary" sx={{ mr: 1 }} />
                }}
              />
            </Grid>
            
            <Grid item xs={12}>
              <TextField
                required
                fullWidth
                label={formData.accountType === 'individual' ? 'T.C. Kimlik Numarası' : 'Vergi Numarası'}
                name="taxIdOrNationalId"
                value={formData.taxIdOrNationalId}
                onChange={handleChange}
                inputProps={{
                  maxLength: formData.accountType === 'individual' ? 11 : 10
                }}
              />
            </Grid>
          </Grid>
        );
      
      case 1:
        return (
          <Grid container spacing={3}>
            <Grid item xs={12}>
              <TextField
                required
                fullWidth
                label="Telefon Numarası"
                name="phoneNumber"
                value={formData.phoneNumber}
                onChange={handleChange}
                InputProps={{
                  startAdornment: <Phone color="primary" sx={{ mr: 1 }} />
                }}
              />
            </Grid>
            
            <Grid item xs={12}>
              <TextField
                required
                fullWidth
                label="E-posta Adresi"
                name="email"
                type="email"
                value={formData.email}
                onChange={handleChange}
                InputProps={{
                  startAdornment: <Email color="primary" sx={{ mr: 1 }} />
                }}
              />
            </Grid>
            
            <Grid item xs={12}>
              <TextField
                required
                fullWidth
                label="Mağaza İsmi"
                name="storeName"
                value={formData.storeName}
                onChange={handleChange}
                helperText="Müşterilerinizin göreceği mağaza adı"
                InputProps={{
                  startAdornment: <Business color="primary" sx={{ mr: 1 }} />
                }}
              />
            </Grid>
          </Grid>
        );
      
      case 2:
        return (
          <Grid container spacing={3}>
            <Grid item xs={12}>
              <TextField
                required
                fullWidth
                multiline
                rows={3}
                label="Fatura Adresi"
                name="billingAddress"
                value={formData.billingAddress}
                onChange={handleChange}
                InputProps={{
                  startAdornment: <Home color="primary" sx={{ mr: 1 }} />
                }}
              />
            </Grid>
            
            <Grid item xs={12}>
              <TextField
                required
                fullWidth
                multiline
                rows={3}
                label="İşletme Adresi"
                name="businessAddress"
                value={formData.businessAddress}
                onChange={handleChange}
                InputProps={{
                  startAdornment: <Business color="primary" sx={{ mr: 1 }} />
                }}
              />
            </Grid>
            
            <Grid item xs={12}>
              <FormControlLabel
                control={
                  <Checkbox
                    name="useBusinessAddressForShipping"
                    checked={formData.useBusinessAddressForShipping}
                    onChange={handleCheckboxChange}
                  />
                }
                label="Gönderim adresi işletme adresi ile aynı"
              />
            </Grid>
            
            {!formData.useBusinessAddressForShipping && (
              <Grid item xs={12}>
                <TextField
                  required
                  fullWidth
                  multiline
                  rows={3}
                  label="Depo veya Gönderim Adresi"
                  name="shippingAddress"
                  value={formData.shippingAddress}
                  onChange={handleChange}
                  InputProps={{
                    startAdornment: <LocationOn color="primary" sx={{ mr: 1 }} />
                  }}
                />
              </Grid>
            )}
          </Grid>
        );
      
      case 3:
        return (
          <Grid container spacing={3}>
            <Grid item xs={12}>
              <TextField
                required
                fullWidth
                label="Banka Adı"
                name="bankName"
                value={formData.bankName}
                onChange={handleChange}
                InputProps={{
                  startAdornment: <AccountBalance color="primary" sx={{ mr: 1 }} />
                }}
              />
            </Grid>
            
            <Grid item xs={12}>
              <TextField
                required
                fullWidth
                label="IBAN Numarası"
                name="ibanNumber"
                value={formData.ibanNumber}
                onChange={handleChange}
                inputProps={{
                  maxLength: 26
                }}
                helperText="Ödemelerin yapılacağı hesap numarası (TR ile başlayan 26 haneli IBAN)"
              />
            </Grid>
            
            <Grid item xs={12}>
              <TextField
                required
                fullWidth
                label="Hesap Sahibinin Adı"
                name="accountHolderName"
                value={formData.accountHolderName}
                onChange={handleChange}
                helperText={formData.accountType === 'company' ? 
                  "Şirket adına açılmış hesap olmalı" : 
                  "Başvuru sahibi adına açılmış hesap olmalı"}
              />
            </Grid>
          </Grid>
        );
      
      case 4:
        return (
          <Grid container spacing={3}>
            <Grid item xs={12}>
              <FormControl fullWidth required>
                <InputLabel>Satış Yapılacak Kategoriler</InputLabel>
                <Select
                  multiple
                  name="selectedCategories"
                  value={formData.selectedCategories}
                  onChange={handleMultiSelectChange as any}
                  renderValue={(selected) => (selected as string[]).join(', ')}
                  startAdornment={<Category color="primary" sx={{ mr: 1 }} />}
                >
                  {productCategories.map((category) => (
                    <MenuItem key={category} value={category}>
                      {category}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Grid>
            
            <Grid item xs={12}>
              <FormControlLabel
                control={
                  <Checkbox
                    name="hasTrademark"
                    checked={formData.hasTrademark}
                    onChange={handleCheckboxChange}
                  />
                }
                label="Marka Tescil Belgesine Sahibim"
              />
            </Grid>
            
            {formData.hasTrademark && (
              <Grid item xs={12}>
                <Button
                  variant="outlined"
                  component="label"
                  startIcon={<CloudUpload />}
                  fullWidth
                >
                  Marka Tescil Belgesi Yükle
                  <input
                    type="file"
                    hidden
                    onChange={(e) => handleFileChange(e as any, 'trademarkDocument')}
                    accept="image/*,.pdf"
                  />
                </Button>
                {previews.trademarkDocument && (
                  <Box mt={2} textAlign="center">
                    <img 
                      src={previews.trademarkDocument} 
                      alt="Marka Tescil Belgesi" 
                      style={{ maxWidth: '100%', maxHeight: '200px' }} 
                    />
                  </Box>
                )}
              </Grid>
            )}
            
            <Grid item xs={12}>
              <FormControlLabel
                control={
                  <Checkbox
                    name="hasAuthorizedSellerCertificate"
                    checked={formData.hasAuthorizedSellerCertificate}
                    onChange={handleCheckboxChange}
                  />
                }
                label="Yetkili Satıcı Belgesine Sahibim"
              />
            </Grid>
            
            {formData.hasAuthorizedSellerCertificate && (
              <Grid item xs={12}>
                <Button
                  variant="outlined"
                  component="label"
                  startIcon={<CloudUpload />}
                  fullWidth
                >
                  Yetkili Satıcı Belgesi Yükle
                  <input
                    type="file"
                    hidden
                    onChange={(e) => handleFileChange(e as any, 'authorizedSellerDocument')}
                    accept="image/*,.pdf"
                  />
                </Button>
                {previews.authorizedSellerDocument && (
                  <Box mt={2} textAlign="center">
                    <img 
                      src={previews.authorizedSellerDocument} 
                      alt="Yetkili Satıcı Belgesi" 
                      style={{ maxWidth: '100%', maxHeight: '200px' }} 
                    />
                  </Box>
                )}
              </Grid>
            )}
          </Grid>
        );
      
      case 5:
        return (
          <Grid container spacing={3}>
            <Grid item xs={12} md={6}>
              <Typography variant="subtitle1" gutterBottom>
                Kimlik Fotoğrafı (Ön Yüz)
              </Typography>
              <Button
                variant="outlined"
                component="label"
                startIcon={<CloudUpload />}
                fullWidth
              >
                Dosya Seç
                <input
                  type="file"
                  hidden
                  onChange={(e) => handleFileChange(e as any, 'idCardFront')}
                  accept="image/*"
                />
              </Button>
              {previews.idCardFront && (
                <Box mt={2} textAlign="center">
                  <img 
                    src={previews.idCardFront} 
                    alt="Kimlik Ön Yüz" 
                    style={{ maxWidth: '100%', maxHeight: '200px' }} 
                  />
                </Box>
              )}
            </Grid>
            
            <Grid item xs={12} md={6}>
              <Typography variant="subtitle1" gutterBottom>
                Kimlik Fotoğrafı (Arka Yüz)
              </Typography>
              <Button
                variant="outlined"
                component="label"
                startIcon={<CloudUpload />}
                fullWidth
              >
                Dosya Seç
                <input
                  type="file"
                  hidden
                  onChange={(e) => handleFileChange(e as any, 'idCardBack')}
                  accept="image/*"
                />
              </Button>
              {previews.idCardBack && (
                <Box mt={2} textAlign="center">
                  <img 
                    src={previews.idCardBack} 
                    alt="Kimlik Arka Yüz" 
                    style={{ maxWidth: '100%', maxHeight: '200px' }} 
                  />
                </Box>
              )}
            </Grid>
            
            <Grid item xs={12}>
              <Typography variant="subtitle1" gutterBottom>
                Fatura Fotoğrafı
              </Typography>
              <Button
                variant="outlined"
                component="label"
                startIcon={<CloudUpload />}
                fullWidth
              >
                Dosya Seç
                <input
                  type="file"
                  hidden
                  onChange={(e) => handleFileChange(e as any, 'invoiceImage')}
                  accept="image/*"
                />
              </Button>
              {previews.invoiceImage && (
                <Box mt={2} textAlign="center">
                  <img 
                    src={previews.invoiceImage} 
                    alt="Fatura" 
                    style={{ maxWidth: '100%', maxHeight: '200px' }} 
                  />
                </Box>
              )}
            </Grid>
            
            <Grid item xs={12}>
              <Divider sx={{ my: 2 }} />
              <Typography variant="h6" gutterBottom>
                Sözleşmeler ve Onaylar
              </Typography>
              
              <FormControlLabel
                control={
                  <Checkbox
                    name="agreeSeller"
                    checked={formData.agreeSeller}
                    onChange={handleCheckboxChange}
                    required
                  />
                }
                label="Satıcı Sözleşmesini okudum ve kabul ediyorum"
              />
              
              <FormControlLabel
                control={
                  <Checkbox
                    name="agreePrivacy"
                    checked={formData.agreePrivacy}
                    onChange={handleCheckboxChange}
                    required
                  />
                }
                label="KVKK ve Gizlilik Politikasını okudum ve kabul ediyorum"
              />
              
              <FormControlLabel
                control={
                  <Checkbox
                    name="agreeFees"
                    checked={formData.agreeFees}
                    onChange={handleCheckboxChange}
                    required
                  />
                }
                label="Komisyon ve Ücret Politikalarını kabul ediyorum"
              />
            </Grid>
          </Grid>
        );
      
      default:
        return 'Bilinmeyen adım';
    }
  };

  return (
    <Container component="main" maxWidth="md" sx={{ pt: 12, pb: 8 }}>
      <MotionBox
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
      >
        <Typography variant="h4" gutterBottom align="center" fontWeight="600" color="primary">
          Satıcı Hesabı Başvurusu
        </Typography>
        
        <Typography variant="body1" align="center" sx={{ mb: 4 }}>
          Emozon'da satış yapmak için aşağıdaki adımları tamamlayın
        </Typography>
        
        {error && (
          <Alert severity="error" sx={{ mb: 3 }}>
            {error}
          </Alert>
        )}
        
        {success && (
          <Alert severity="success" sx={{ mb: 3 }}>
            {success}
          </Alert>
        )}
        
        <MotionPaper elevation={3} sx={{ p: 3, borderRadius: 2, mb: 4 }}>
          <Stepper activeStep={activeStep} alternativeLabel sx={{ mb: 4 }}>
            {steps.map((label) => (
              <Step key={label}>
                <StepLabel>{label}</StepLabel>
              </Step>
            ))}
          </Stepper>
          
          <Box>
            {activeStep === steps.length ? (
              <Box sx={{ mt: 2, textAlign: 'center' }}>
                <Typography variant="h6" gutterBottom>
                  Başvurunuz gönderildi!
                </Typography>
                <Typography variant="body1" paragraph>
                  Başvurunuz incelendikten sonra size e-posta ile bilgi verilecektir.
                </Typography>
                <Button 
                  variant="contained" 
                  onClick={() => navigate('/profile')}
                  sx={{ mt: 2 }}
                >
                  Profil Sayfasına Dön
                </Button>
              </Box>
            ) : (
              <>
                <Box sx={{ mb: 4 }}>
                  {getStepContent(activeStep)}
                </Box>
                <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                  <Button
                    disabled={activeStep === 0}
                    onClick={handleBack}
                    startIcon={<NavigateBefore />}
                  >
                    Geri
                  </Button>
                  <Box>
                    {activeStep === steps.length - 1 ? (
                      <Button
                        variant="contained"
                        color="primary"
                        onClick={handleSubmit}
                        disabled={loading}
                        startIcon={loading ? <CircularProgress size={20} /> : <Save />}
                      >
                        {loading ? 'Gönderiliyor...' : 'Başvuruyu Tamamla'}
                      </Button>
                    ) : (
                      <Button
                        variant="contained"
                        color="primary"
                        onClick={handleNext}
                        endIcon={<NavigateNext />}
                      >
                        Sonraki
                      </Button>
                    )}
                  </Box>
                </Box>
              </>
            )}
          </Box>
        </MotionPaper>
      </MotionBox>
    </Container>
  );
} 