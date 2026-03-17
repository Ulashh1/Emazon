import React, { useState, useEffect } from 'react';
import {
  Container,
  Typography,
  Box,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Button,
  IconButton,
  Chip,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  TextField,
  Grid,
  CircularProgress,
  Alert,
  Tabs,
  Tab,
  useTheme,
  Divider,
  Card,
  CardContent,
  CardActions
} from '@mui/material';
import {
  Visibility as VisibilityIcon,
  Check as CheckIcon,
  Clear as ClearIcon,
  Search as SearchIcon,
  Save as SaveIcon,
  Send as SendIcon,
  ChevronLeft as ChevronLeftIcon
} from '@mui/icons-material';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { db } from '../../config/firebase';
import { collection, getDocs, doc, updateDoc, getDoc, query, where, orderBy, Timestamp } from 'firebase/firestore';

// Başvuru durumu için tip tanımı
type ApplicationStatus = 'pending' | 'approved' | 'rejected' | 'additional_info_required';

// Başvuru veri tipini tanımlayalım
interface SellerApplication {
  id: string;
  userId: string;
  applicationDate: Timestamp;
  status: ApplicationStatus;
  personalInfo: {
    accountType: 'individual' | 'company';
    fullNameOrCompanyName: string;
    taxIdOrNationalId: string;
  };
  contactInfo: {
    phoneNumber: string;
    email: string;
    storeName: string;
  };
  // Diğer alanlar...
  createdAt: string;
  updatedAt: string;
}

// Başvuru detayı dialgogu için props
interface ApplicationDetailDialogProps {
  open: boolean;
  application: SellerApplication | null;
  onClose: () => void;
  onStatusChange: (id: string, status: ApplicationStatus, comment: string) => Promise<void>;
}

// Başvuru detayı dialog bileşeni
const ApplicationDetailDialog: React.FC<ApplicationDetailDialogProps> = ({
  open,
  application,
  onClose,
  onStatusChange
}) => {
  const { t } = useTranslation();
  const [loading, setLoading] = useState(false);
  const [comment, setComment] = useState('');
  const [newStatus, setNewStatus] = useState<ApplicationStatus>('pending');
  
  useEffect(() => {
    if (application) {
      setNewStatus(application.status);
    }
  }, [application]);
  
  const handleStatusChange = async () => {
    if (!application) return;
    
    setLoading(true);
    try {
      await onStatusChange(application.id, newStatus, comment);
      onClose();
    } catch (error) {
      console.error('Status değişikliği hatası:', error);
    } finally {
      setLoading(false);
    }
  };
  
  return (
    <Dialog open={open} onClose={onClose} maxWidth="md" fullWidth>
      {application ? (
        <>
          <DialogTitle>
            <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <Typography variant="h6">
                {t('admin.sellerApplications.applicationDetail', { defaultValue: 'Başvuru Detayı' })} - {application.contactInfo.storeName}
              </Typography>
              <Chip 
                label={t(`admin.sellerApplications.status.${application.status}`, {
                  defaultValue: application.status === 'pending' ? 'Bekleyen' : 
                                application.status === 'approved' ? 'Onaylanan' : 
                                application.status === 'rejected' ? 'Reddedilen' : 
                                'Ek Bilgi İstenen'
                })} 
                color={
                  application.status === 'approved' ? 'success' :
                  application.status === 'rejected' ? 'error' :
                  application.status === 'additional_info_required' ? 'warning' : 'info'
                }
              />
            </Box>
          </DialogTitle>
          <DialogContent dividers>
            <Grid container spacing={3}>
              {/* Kişisel Bilgiler */}
              <Grid item xs={12} md={6}>
                <Card variant="outlined" sx={{ height: '100%' }}>
                  <CardContent>
                    <Typography variant="h6" gutterBottom>
                      {t('sellerApplication.step1', { defaultValue: 'Kişisel Bilgiler' })}
                    </Typography>
                    <Box sx={{ mt: 2 }}>
                      <Typography variant="body2" color="text.secondary">
                        {t('sellerApplication.accountType', { defaultValue: 'Hesap Türü' })}
                      </Typography>
                      <Typography variant="body1" gutterBottom>
                        {t(`sellerApplication.accountTypes.${application.personalInfo.accountType}`, {
                          defaultValue: application.personalInfo.accountType === 'individual' ? 'Bireysel' : 'Kurumsal'
                        })}
                      </Typography>
                      
                      <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
                        {t('sellerApplication.fullNameOrCompanyName', { defaultValue: 'Ad Soyad / Şirket Adı' })}
                      </Typography>
                      <Typography variant="body1" gutterBottom>
                        {application.personalInfo.fullNameOrCompanyName}
                      </Typography>
                      
                      <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
                        {t('sellerApplication.taxIdOrNationalId', { defaultValue: 'VKN / TCKN' })}
                      </Typography>
                      <Typography variant="body1">
                        {application.personalInfo.taxIdOrNationalId}
                      </Typography>
                    </Box>
                  </CardContent>
                </Card>
              </Grid>
              
              {/* İletişim Bilgileri */}
              <Grid item xs={12} md={6}>
                <Card variant="outlined" sx={{ height: '100%' }}>
                  <CardContent>
                    <Typography variant="h6" gutterBottom>
                      {t('sellerApplication.step2', { defaultValue: 'İletişim Bilgileri' })}
                    </Typography>
                    <Box sx={{ mt: 2 }}>
                      <Typography variant="body2" color="text.secondary">
                        {t('sellerApplication.phone', { defaultValue: 'Telefon' })}
                      </Typography>
                      <Typography variant="body1" gutterBottom>
                        {application.contactInfo.phoneNumber}
                      </Typography>
                      
                      <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
                        {t('sellerApplication.email', { defaultValue: 'E-posta' })}
                      </Typography>
                      <Typography variant="body1" gutterBottom>
                        {application.contactInfo.email}
                      </Typography>
                      
                      <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
                        {t('sellerApplication.storeName', { defaultValue: 'Mağaza Adı' })}
                      </Typography>
                      <Typography variant="body1">
                        {application.contactInfo.storeName}
                      </Typography>
                    </Box>
                  </CardContent>
                </Card>
              </Grid>
              
              {/* Başvuru tarih bilgileri */}
              <Grid item xs={12}>
                <Box sx={{ bgcolor: 'background.paper', p: 2, borderRadius: 1 }}>
                  <Grid container spacing={2}>
                    <Grid item xs={6}>
                      <Typography variant="body2" color="text.secondary">
                        {t('admin.sellerApplications.applicationDate', { defaultValue: 'Başvuru Tarihi' })}
                      </Typography>
                      <Typography variant="body1">
                        {application.applicationDate ? new Date(application.applicationDate.seconds * 1000).toLocaleDateString('tr-TR') : '-'}
                      </Typography>
                    </Grid>
                    <Grid item xs={6}>
                      <Typography variant="body2" color="text.secondary">
                        {t('admin.sellerApplications.lastUpdated', { defaultValue: 'Son Güncelleme' })}
                      </Typography>
                      <Typography variant="body1">
                        {new Date(application.updatedAt).toLocaleDateString('tr-TR')}
                      </Typography>
                    </Grid>
                  </Grid>
                </Box>
              </Grid>
              
              {/* Durum değiştirme */}
              <Grid item xs={12}>
                <Box sx={{ border: 1, borderColor: 'divider', borderRadius: 1, p: 2, mt: 2 }}>
                  <Typography variant="h6" gutterBottom>
                    {t('admin.sellerApplications.updateStatus', { defaultValue: 'Durum Güncelle' })}
                  </Typography>
                  
                  <Box sx={{ display: 'flex', gap: 2, mb: 2, flexWrap: 'wrap' }}>
                    <Button 
                      variant={newStatus === 'pending' ? 'contained' : 'outlined'}
                      color="info"
                      onClick={() => setNewStatus('pending')}
                    >
                      {t('admin.sellerApplications.status.pending', { defaultValue: 'Bekleyen' })}
                    </Button>
                    <Button 
                      variant={newStatus === 'approved' ? 'contained' : 'outlined'}
                      color="success"
                      onClick={() => setNewStatus('approved')}
                      startIcon={<CheckIcon />}
                    >
                      {t('admin.sellerApplications.status.approved', { defaultValue: 'Onayla' })}
                    </Button>
                    <Button 
                      variant={newStatus === 'rejected' ? 'contained' : 'outlined'}
                      color="error"
                      onClick={() => setNewStatus('rejected')}
                      startIcon={<ClearIcon />}
                    >
                      {t('admin.sellerApplications.status.rejected', { defaultValue: 'Reddet' })}
                    </Button>
                    <Button 
                      variant={newStatus === 'additional_info_required' ? 'contained' : 'outlined'}
                      color="warning"
                      onClick={() => setNewStatus('additional_info_required')}
                    >
                      {t('admin.sellerApplications.status.additional_info_required', { defaultValue: 'Ek Bilgi İste' })}
                    </Button>
                  </Box>
                  
                  <TextField
                    label={t('admin.sellerApplications.comment', { defaultValue: 'Yorum' })}
                    multiline
                    rows={4}
                    fullWidth
                    value={comment}
                    onChange={(e) => setComment(e.target.value)}
                    variant="outlined"
                    placeholder={t('admin.sellerApplications.commentPlaceholder', { defaultValue: 'Başvuru hakkında bir yorum ekleyin...' })}
                  />
                </Box>
              </Grid>
            </Grid>
          </DialogContent>
          <DialogActions>
            <Button onClick={onClose} color="inherit">
              {t('common.cancel', { defaultValue: 'İptal' })}
            </Button>
            <Button 
              onClick={handleStatusChange} 
              color="primary" 
              variant="contained"
              disabled={loading}
              startIcon={loading ? <CircularProgress size={20} /> : <SaveIcon />}
            >
              {t('admin.sellerApplications.saveStatus', { defaultValue: 'Durumu Kaydet' })}
            </Button>
          </DialogActions>
        </>
      ) : (
        <DialogContent>
          <CircularProgress />
        </DialogContent>
      )}
    </Dialog>
  );
};

// Ana bileşen - Satıcı Başvuruları Yönetimi
const SellerApplicationsManagement = () => {
  const { t } = useTranslation();
  const theme = useTheme();
  const navigate = useNavigate();
  
  const [tabValue, setTabValue] = useState<ApplicationStatus | 'all'>('all');
  const [applications, setApplications] = useState<SellerApplication[]>([]);
  const [filteredApplications, setFilteredApplications] = useState<SellerApplication[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  
  const [selectedApplication, setSelectedApplication] = useState<SellerApplication | null>(null);
  const [detailDialogOpen, setDetailDialogOpen] = useState(false);
  
  // Başvuruları getir
  const fetchApplications = async () => {
    setLoading(true);
    setError(null);
    
    try {
      const applicationsRef = collection(db, 'sellerApplications');
      const q = query(applicationsRef, orderBy('applicationDate', 'desc'));
      const querySnapshot = await getDocs(q);
      
      const applicationsList: SellerApplication[] = [];
      querySnapshot.forEach((doc) => {
        applicationsList.push({
          id: doc.id,
          ...doc.data()
        } as SellerApplication);
      });
      
      setApplications(applicationsList);
      setFilteredApplications(applicationsList);
    } catch (error) {
      console.error('Başvurular yüklenirken hata oluştu:', error);
      setError(t('admin.sellerApplications.loadError'));
    } finally {
      setLoading(false);
    }
  };
  
  // İlk yüklemede verileri getir
  useEffect(() => {
    fetchApplications();
  }, []);
  
  // Tab değiştiğinde veya arama sorgusu değiştiğinde filtreleme yap
  useEffect(() => {
    let result = [...applications];
    
    // Duruma göre filtrele
    if (tabValue !== 'all') {
      result = result.filter(app => app.status === tabValue);
    }
    
    // Arama sorgusu varsa filtrele
    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      result = result.filter(
        app => app.personalInfo.fullNameOrCompanyName.toLowerCase().includes(query) ||
               app.contactInfo.storeName.toLowerCase().includes(query) ||
               app.contactInfo.email.toLowerCase().includes(query)
      );
    }
    
    setFilteredApplications(result);
  }, [tabValue, searchQuery, applications]);
  
  // Tab değiştirme
  const handleTabChange = (event: React.SyntheticEvent, newValue: ApplicationStatus | 'all') => {
    setTabValue(newValue);
  };
  
  // Detay dialogunu açma
  const handleOpenDetail = async (appId: string) => {
    const selectedApp = applications.find(app => app.id === appId);
    if (selectedApp) {
      setSelectedApplication(selectedApp);
      setDetailDialogOpen(true);
    }
  };
  
  // Başvuru durumunu güncelleme
  const handleStatusChange = async (appId: string, status: ApplicationStatus, comment: string) => {
    try {
      const appRef = doc(db, 'sellerApplications', appId);
      await updateDoc(appRef, {
        status,
        statusComment: comment,
        updatedAt: new Date().toISOString()
      });
      
      // Uygulamayı güncelle
      setApplications(prev => 
        prev.map(app => 
          app.id === appId ? { ...app, status, updatedAt: new Date().toISOString() } : app
        )
      );
      
      // TODO: Email bildirimi gönder
      
      return Promise.resolve();
    } catch (error) {
      console.error('Durum güncellenirken hata oluştu:', error);
      return Promise.reject(error);
    }
  };
  
  // Durum gösterimi için chip rengi belirle
  const getStatusColor = (status: ApplicationStatus) => {
    switch (status) {
      case 'approved':
        return 'success';
      case 'rejected':
        return 'error';
      case 'additional_info_required':
        return 'warning';
      default:
        return 'info';
    }
  };
  
  return (
    <Container maxWidth="lg" sx={{ mt: 4, mb: 4 }}>
      {/* Başlık ve Geri Butonu */}
      <Box sx={{ display: 'flex', alignItems: 'center', mb: 4 }}>
        <Button
          startIcon={<ChevronLeftIcon />}
          onClick={() => navigate('/admin')}
          sx={{ mr: 2 }}
        >
          {t('common.back', { defaultValue: 'Geri' })}
        </Button>
        <Typography variant="h4" component="h1">
          {t('admin.sellerApplications.title', { defaultValue: 'Satıcı Başvuruları' })}
        </Typography>
      </Box>
      
      {/* Hata mesajı */}
      {error && (
        <Alert severity="error" sx={{ mb: 3 }}>
          {error}
        </Alert>
      )}
      
      {/* Arama ve Filtreleme */}
      <Paper sx={{ mb: 3, p: 2 }}>
        <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
          <TextField
            label={t('admin.sellerApplications.search', { defaultValue: 'Ara' })}
            variant="outlined"
            size="small"
            fullWidth
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            InputProps={{
              startAdornment: <SearchIcon color="action" sx={{ mr: 1 }} />
            }}
            sx={{ mr: 2 }}
          />
          <Button
            variant="contained"
            color="primary"
            onClick={fetchApplications}
            disabled={loading}
          >
            {t('common.refresh', { defaultValue: 'Yenile' })}
          </Button>
        </Box>
        
        <Tabs
          value={tabValue}
          onChange={handleTabChange}
          indicatorColor="primary"
          textColor="primary"
          variant="scrollable"
          scrollButtons="auto"
        >
          <Tab 
            label={t('admin.sellerApplications.allApplications', { defaultValue: 'Tüm Başvurular' })} 
            value="all"
          />
          <Tab 
            label={t('admin.sellerApplications.status.pending', { defaultValue: 'Bekleyen' })} 
            value="pending" 
          />
          <Tab 
            label={t('admin.sellerApplications.status.approved', { defaultValue: 'Onaylanan' })} 
            value="approved"
          />
          <Tab 
            label={t('admin.sellerApplications.status.rejected', { defaultValue: 'Reddedilen' })} 
            value="rejected" 
          />
          <Tab 
            label={t('admin.sellerApplications.status.additional_info_required', { defaultValue: 'Ek Bilgi İstenen' })} 
            value="additional_info_required" 
          />
        </Tabs>
      </Paper>
      
      {/* Başvuru Tablosu */}
      <TableContainer component={Paper}>
        <Table>
          <TableHead>
            <TableRow>
              <TableCell>{t('admin.sellerApplications.storeName', { defaultValue: 'Mağaza Adı' })}</TableCell>
              <TableCell>{t('admin.sellerApplications.applicantName', { defaultValue: 'Başvuran Adı' })}</TableCell>
              <TableCell>{t('admin.sellerApplications.email', { defaultValue: 'E-posta' })}</TableCell>
              <TableCell>{t('admin.sellerApplications.applicationDate', { defaultValue: 'Başvuru Tarihi' })}</TableCell>
              <TableCell>{t('admin.sellerApplications.status', { defaultValue: 'Durum' })}</TableCell>
              <TableCell align="right">{t('common.actions', { defaultValue: 'İşlemler' })}</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {loading ? (
              <TableRow>
                <TableCell colSpan={6} align="center" sx={{ py: 3 }}>
                  <CircularProgress />
                </TableCell>
              </TableRow>
            ) : filteredApplications.length === 0 ? (
              <TableRow>
                <TableCell colSpan={6} align="center" sx={{ py: 3 }}>
                  <Typography variant="body1" color="text.secondary">
                    {t('admin.sellerApplications.noApplications', { defaultValue: 'Başvuru bulunamadı' })}
                  </Typography>
                </TableCell>
              </TableRow>
            ) : (
              filteredApplications.map((application) => (
                <TableRow key={application.id} hover>
                  <TableCell>{application.contactInfo.storeName}</TableCell>
                  <TableCell>{application.personalInfo.fullNameOrCompanyName}</TableCell>
                  <TableCell>{application.contactInfo.email}</TableCell>
                  <TableCell>
                    {application.applicationDate 
                      ? new Date(application.applicationDate.seconds * 1000).toLocaleDateString('tr-TR')
                      : '-'
                    }
                  </TableCell>
                  <TableCell>
                    <Chip 
                      label={t(`admin.sellerApplications.status.${application.status}`, { 
                        defaultValue: application.status === 'pending' ? 'Bekleyen' : 
                                      application.status === 'approved' ? 'Onaylanan' : 
                                      application.status === 'rejected' ? 'Reddedilen' : 
                                      'Ek Bilgi İstenen'
                      })}
                      color={getStatusColor(application.status)}
                      size="small"
                    />
                  </TableCell>
                  <TableCell align="right">
                    <IconButton 
                      color="primary"
                      onClick={() => handleOpenDetail(application.id)}
                    >
                      <VisibilityIcon />
                    </IconButton>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </TableContainer>
      
      {/* Başvuru Detay Dialog */}
      <ApplicationDetailDialog
        open={detailDialogOpen}
        application={selectedApplication}
        onClose={() => setDetailDialogOpen(false)}
        onStatusChange={handleStatusChange}
      />
    </Container>
  );
};

export default SellerApplicationsManagement; 