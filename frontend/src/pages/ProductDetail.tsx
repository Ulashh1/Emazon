import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import {
  Container,
  Grid,
  Typography,
  Button,
  Box,
  Paper,
  Rating,
  Divider,
  Alert,
  Chip,
  IconButton,
  Tabs,
  Tab,
  Table,
  TableBody,
  TableCell,
  TableRow,
  TextField,
  Skeleton,
  Card,
  CardMedia,
  CardContent,
  useTheme,
  List,
  ListItem,
  ListItemIcon,
  ListItemText,
  Avatar,
  Stack
} from '@mui/material';
import {
  ShoppingCart,
  Favorite,
  LocalShipping,
  CheckCircle,
  Store,
  CompareArrows,
  Add,
  Remove,
  ArrowForward,
  StarBorder,
  Info,
  LocalOffer,
  AccessTimeFilled,
  Settings
} from '@mui/icons-material';
import { productService, Product } from '../services/productService';
import { useCart } from '../contexts/CartContext';
import { useAuth } from '../contexts/AuthContext';
import { useCurrency } from '../contexts/CurrencyContext';
import Carousel from 'react-material-ui-carousel';
import { calculateDiscountPercentage } from '../utils/formatCurrency';

interface TabPanelProps {
  children?: React.ReactNode;
  index: number;
  value: number;
}

function TabPanel(props: TabPanelProps) {
  const { children, value, index, ...other } = props;

  return (
    <div
      role="tabpanel"
      hidden={value !== index}
      id={`simple-tabpanel-${index}`}
      aria-labelledby={`simple-tab-${index}`}
      {...other}
    >
      {value === index && (
        <Box sx={{ p: 3 }}>
          {children}
        </Box>
      )}
    </div>
  );
}

// Örnek yorumlar
const exampleReviews = [
  { id: 1, user: 'Ahmet Y.', rating: 5, date: '10.03.2023', comment: 'Harika bir ürün, çok memnun kaldım. Hızlı teslimat için teşekkürler!' },
  { id: 2, user: 'Ayşe K.', rating: 4, date: '05.03.2023', comment: 'Kaliteli ve kullanışlı. Sadece rengi biraz farklı geldi.' },
  { id: 3, user: 'Mehmet S.', rating: 5, date: '01.03.2023', comment: 'Kesinlikle tavsiye ederim. Fiyat/performans ürünü.' }
];

// Örnek benzer ürünler
const similarProductsData = [
  { _id: '1', name: 'Benzer Ürün 1', price: 299.99, image: 'https://picsum.photos/200/300?random=1', rating: 4.5 },
  { _id: '2', name: 'Benzer Ürün 2', price: 349.99, image: 'https://picsum.photos/200/300?random=2', rating: 4.2 },
  { _id: '3', name: 'Benzer Ürün 3', price: 199.99, image: 'https://picsum.photos/200/300?random=3', rating: 4.7 },
  { _id: '4', name: 'Benzer Ürün 4', price: 269.99, image: 'https://picsum.photos/200/300?random=4', rating: 4.0 },
];

function ProductDetail() {
  const { t } = useTranslation();
  const { id } = useParams<{ id: string }>();
  const [product, setProduct] = useState<Product | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [quantity, setQuantity] = useState<number>(1);
  const [tabValue, setTabValue] = useState<number>(0);
  const [isFavorite, setIsFavorite] = useState<boolean>(false);
  const { addToCart, updateQuantity } = useCart();
  const { isAuthenticated } = useAuth();
  const { formatPriceSync, refreshRates } = useCurrency();
  const [formattedPrice, setFormattedPrice] = useState<string>('');
  const [formattedOriginalPrice, setFormattedOriginalPrice] = useState<string>('');
  const theme = useTheme();
  const navigate = useNavigate();

  // Örnek ürün görselleri
  const productImages = [
    product?.image || 'https://picsum.photos/600/400?random=1',
    'https://picsum.photos/600/400?random=2',
    'https://picsum.photos/600/400?random=3',
    'https://picsum.photos/600/400?random=4'
  ];

  useEffect(() => {
    const fetchProductDetails = async () => {
      try {
        setLoading(true);
        if (!id) return;
        
        // Kur bilgisinin güncel olduğundan emin olmak için yenile
        await refreshRates();
        
        const productData = await productService.getProductById(id);
        setProduct(productData);
        setError('');
      } catch (err) {
        console.error(t('products.detail.loadError'), err);
        setError(t('products.detail.loadErrorMessage'));
      } finally {
        setLoading(false);
      }
    };

    fetchProductDetails();
  }, [id, t, refreshRates]);

  // Fiyatları formatla
  useEffect(() => {
    if (product) {
      // localStorage'dan kur bilgisini kullan (daha hızlı)
      setFormattedPrice(formatPriceSync(product.price));
      
      if (product.originalPrice) {
        setFormattedOriginalPrice(formatPriceSync(product.originalPrice));
      }
    }
  }, [product, formatPriceSync]);

  const handleTabChange = (event: React.SyntheticEvent, newValue: number) => {
    setTabValue(newValue);
  };

  const handleQuantityChange = (amount: number) => {
    const newQuantity = Math.max(1, quantity + amount);
    const maxStock = product?.stock || 10;
    setQuantity(Math.min(newQuantity, maxStock));
  };

  const handleAddToCart = async () => {
    if (!product) return;
    
    try {
      if (!isAuthenticated) {
        navigate('/login', { state: { from: `/products/${id}` } });
        return;
      }
      
      await addToCart(product._id);
      updateQuantity(product._id, quantity);
      // Başarı mesajı göster
    } catch (err) {
      console.error('Ürün sepete eklenirken hata oluştu:', err);
      // Hata mesajı göster
    }
  };

  const toggleFavorite = () => {
    if (!isAuthenticated) {
      navigate('/login', { state: { from: `/products/${id}` } });
      return;
    }
    
    setIsFavorite(!isFavorite);
    // Favorilere ekle/çıkar işlemi
  };

  if (loading) {
    return (
      <Container maxWidth="lg" sx={{ mt: 12, mb: 4 }}>
        <Grid container spacing={4}>
          <Grid item xs={12} md={6}>
            <Skeleton variant="rectangular" height={400} />
          </Grid>
          <Grid item xs={12} md={6}>
            <Skeleton variant="text" height={60} width="80%" sx={{ mb: 1 }} />
            <Skeleton variant="text" height={30} width="60%" sx={{ mb: 2 }} />
            <Skeleton variant="text" height={40} width="40%" sx={{ mb: 2 }} />
            <Skeleton variant="text" height={100} sx={{ mb: 2 }} />
            <Skeleton variant="rectangular" height={50} width="60%" sx={{ mb: 1 }} />
          </Grid>
        </Grid>
      </Container>
    );
  }

  if (error) {
    return (
      <Container maxWidth="lg" sx={{ mt: 12, mb: 4 }}>
        <Alert severity="error">{error}</Alert>
      </Container>
    );
  }

  if (!product) {
    return (
      <Container maxWidth="lg" sx={{ mt: 12, mb: 4 }}>
        <Alert severity="info">{t('products.detail.notFound')}</Alert>
      </Container>
    );
  }

  // İndirim hesaplama
  const discountPercent = product.originalPrice 
    ? calculateDiscountPercentage(product.price, product.originalPrice)
    : 0;

  // Benzer ürün fiyatlarını ön formatla
  const similarProducts = similarProductsData.map(prod => ({
    ...prod,
    formattedPrice: formatPriceSync(prod.price)
  }));

  return (
    <Container maxWidth="lg" sx={{ mt: 12, mb: 8 }}>
      {/* Ürün Detay Kısmı */}
      <Paper elevation={2} sx={{ p: { xs: 2, md: 3 }, mb: 4, borderRadius: 2 }}>
        <Grid container spacing={4}>
          {/* Ürün Görselleri */}
          <Grid item xs={12} md={6}>
            <Box sx={{ position: 'relative' }}>
              <Carousel
                animation="slide"
                navButtonsAlwaysVisible
                indicators={true}
                sx={{ 
                  borderRadius: 2,
                  overflow: 'hidden',
                  mb: 2,
                  '& .MuiButtonBase-root': {
                    color: theme.palette.primary.main
                  }
                }}
              >
                {productImages.map((img, i) => (
                  <Box 
                    key={i} 
                    sx={{
                      height: 400,
                      display: 'flex',
                      justifyContent: 'center',
                      alignItems: 'center',
                      bgcolor: 'white'
                    }}
                  >
                    <img 
                      src={img} 
                      alt={`${product.name} ${i+1}`}
                      style={{ maxWidth: '100%', maxHeight: '100%', objectFit: 'contain' }}
                    />
                  </Box>
                ))}
              </Carousel>
              
              {discountPercent > 0 && (
                <Chip
                  label={`%${discountPercent} ${t('products.discount')}`}
                  color="error"
                  sx={{
                    position: 'absolute',
                    top: 16,
                    left: 16,
                    fontWeight: 'bold',
                    fontSize: '0.875rem'
                  }}
                />
              )}
            </Box>
            
            {/* Küçük görsel önizlemeleri */}
            <Box sx={{ display: 'flex', gap: 1, mt: 2, justifyContent: 'center' }}>
              {productImages.slice(0, 4).map((img, i) => (
                <Box
                  key={i}
                  sx={{
                    width: 60,
                    height: 60,
                    borderRadius: 1,
                    overflow: 'hidden',
                    cursor: 'pointer',
                    border: '1px solid',
                    borderColor: 'divider'
                  }}
                >
                  <img
                    src={img}
                    alt={`${t('products.detail.thumbnail')} ${i+1}`}
                    style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                  />
                </Box>
              ))}
            </Box>
          </Grid>
          
          {/* Ürün Bilgileri */}
          <Grid item xs={12} md={6}>
            <Box sx={{ mb: 1 }}>
              <Chip 
                label={product.category} 
                size="small" 
                sx={{ mr: 1, bgcolor: theme.palette.primary.light, color: 'white' }}
              />
              {product.stock > 0 ? (
                <Chip 
                  icon={<CheckCircle fontSize="small" />} 
                  label={t('products.inStock')} 
                  size="small" 
                  color="success"
                />
              ) : (
                <Chip 
                  label={t('products.outOfStock')} 
                  size="small" 
                  color="error"
                />
              )}
            </Box>
            
            <Typography variant="h4" component="h1" fontWeight="600" gutterBottom>
              {product.name}
            </Typography>
            
            <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
              <Rating value={product.rating || 0} precision={0.5} readOnly />
              <Typography variant="body2" sx={{ ml: 1, color: 'text.secondary' }}>
                ({product.reviewCount || 0} {t('products.reviews')})
              </Typography>
              <Typography variant="body2" sx={{ ml: 2, color: 'text.secondary' }}>
                {t('products.detail.brand')}: <strong>{product.brand || 'Emozon'}</strong>
              </Typography>
            </Box>

            <Box sx={{ display: 'flex', alignItems: 'baseline', mb: 2 }}>
              <Typography variant="h4" fontWeight="600" color="primary">
                {formattedPrice}
              </Typography>
              
              {product.originalPrice && (
                <Typography 
                  variant="body1" 
                  sx={{ 
                    ml: 2, 
                    textDecoration: 'line-through',
                    color: 'text.secondary'
                  }}
                >
                  {formattedOriginalPrice}
                </Typography>
              )}
            </Box>

            <Typography variant="body1" paragraph sx={{ mb: 3 }}>
              {product.description}
            </Typography>

            <Divider sx={{ my: 2 }} />
            
            {/* Satın Alma Bölümü */}
            <Box sx={{ mb: 3 }}>
              <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                <Typography variant="subtitle1" sx={{ mr: 2 }}>{t('cart.quantity')}:</Typography>
                <Box sx={{ display: 'flex', alignItems: 'center', border: 1, borderColor: 'divider', borderRadius: 1 }}>
                  <IconButton 
                    size="small" 
                    onClick={() => handleQuantityChange(-1)}
                    disabled={quantity <= 1}
                  >
                    <Remove fontSize="small" />
                  </IconButton>
                  
                  <Typography sx={{ mx: 2, minWidth: '24px', textAlign: 'center' }}>
                    {quantity}
                  </Typography>
                  
                  <IconButton 
                    size="small" 
                    onClick={() => handleQuantityChange(1)}
                    disabled={quantity >= (product.stock || 10)}
                  >
                    <Add fontSize="small" />
                  </IconButton>
                </Box>
                
                <Typography variant="body2" sx={{ ml: 2, color: 'text.secondary' }}>
                  {product.stock || 10} {t('products.detail.inStockCount')}
                </Typography>
              </Box>

              <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 2, mt: 3 }}>
                <Button
                  variant="contained"
                  color="primary"
                  size="large"
                  startIcon={<ShoppingCart />}
                  disabled={product.stock === 0}
                  onClick={handleAddToCart}
                  sx={{ 
                    flex: { xs: '1 0 100%', sm: '1 1 auto' }, 
                    py: 1.5,
                    mb: { xs: 1, sm: 0 }
                  }}
                >
                  {t('products.addToCart')}
                </Button>
                
                <Button
                  variant="outlined"
                  color="primary"
                  size="large"
                  startIcon={<Favorite color={isFavorite ? "error" : "inherit"} />}
                  onClick={toggleFavorite}
                  sx={{ flex: { xs: '1 1 auto', sm: 'none' }, py: 1.5 }}
                >
                  {t('products.detail.addToFavorites')}
                </Button>
                
                <Button
                  variant="outlined"
                  color="primary"
                  size="large"
                  startIcon={<CompareArrows />}
                  sx={{ flex: { xs: '1 1 auto', sm: 'none' }, py: 1.5 }}
                >
                  {t('products.detail.compare')}
                </Button>
              </Box>
            </Box>
            
            <Divider sx={{ my: 2 }} />
            
            {/* Teslimat Bilgileri */}
            <Box>
              <List dense disablePadding>
                <ListItem disableGutters>
                  <ListItemIcon sx={{ minWidth: 40 }}>
                    <LocalShipping color="primary" />
                  </ListItemIcon>
                  <ListItemText 
                    primary={t('home.features.shipping.title')} 
                    secondary={t('products.detail.fastDeliveryInfo')}
                  />
                </ListItem>
                
                <ListItem disableGutters>
                  <ListItemIcon sx={{ minWidth: 40 }}>
                    <Store color="primary" />
                  </ListItemIcon>
                  <ListItemText 
                    primary={t('products.detail.storePickup')} 
                    secondary={t('products.detail.storePickupInfo')}
                  />
                </ListItem>
                
                <ListItem disableGutters>
                  <ListItemIcon sx={{ minWidth: 40 }}>
                    <LocalOffer color="primary" />
                  </ListItemIcon>
                  <ListItemText 
                    primary={t('products.detail.returnGuarantee')} 
                    secondary={t('products.detail.returnInfo')}
                  />
                </ListItem>
              </List>
            </Box>
          </Grid>
        </Grid>
      </Paper>
      
      {/* Detay Sekmeleri */}
      <Paper elevation={2} sx={{ borderRadius: 2, mb: 4 }}>
        <Tabs 
          value={tabValue} 
          onChange={handleTabChange} 
          variant="scrollable"
          scrollButtons="auto"
          textColor="primary"
          indicatorColor="primary"
          sx={{ 
            borderBottom: 1, 
            borderColor: 'divider',
            px: { xs: 1, sm: 2 }
          }}
        >
          <Tab label={t('products.detail.description')} icon={<Info />} iconPosition="start" />
          <Tab label={t('products.detail.specifications')} icon={<Settings />} iconPosition="start" />
          <Tab label={t('products.reviews')} icon={<StarBorder />} iconPosition="start" />
        </Tabs>
        
        <TabPanel value={tabValue} index={0}>
          <Typography variant="h6" gutterBottom>{t('products.details')}</Typography>
          <Typography variant="body1" paragraph>
            {product.description}
          </Typography>
          <Typography variant="body1" paragraph>
            {t('products.detail.qualityInfo')}
          </Typography>
          <Typography variant="body1" paragraph>
            {t('products.detail.contactInfo')}
          </Typography>
        </TabPanel>
        
        <TabPanel value={tabValue} index={1}>
          <Typography variant="h6" gutterBottom>{t('products.detail.specifications')}</Typography>
          
          <Table size="small">
            <TableBody>
              <TableRow>
                <TableCell component="th" sx={{ fontWeight: 'bold', width: '30%' }}>{t('products.detail.brand')}</TableCell>
                <TableCell>{product.brand || 'Emozon'}</TableCell>
              </TableRow>
              <TableRow>
                <TableCell component="th" sx={{ fontWeight: 'bold' }}>{t('products.category')}</TableCell>
                <TableCell>{product.category}</TableCell>
              </TableRow>
              <TableRow>
                <TableCell component="th" sx={{ fontWeight: 'bold' }}>{t('products.detail.warranty')}</TableCell>
                <TableCell>24 {t('products.detail.months')}</TableCell>
              </TableRow>
              <TableRow>
                <TableCell component="th" sx={{ fontWeight: 'bold' }}>{t('products.detail.stockCode')}</TableCell>
                <TableCell>EMZ{product._id}</TableCell>
              </TableRow>
              <TableRow>
                <TableCell component="th" sx={{ fontWeight: 'bold' }}>{t('products.detail.origin')}</TableCell>
                <TableCell>{t('products.detail.madeIn')}</TableCell>
              </TableRow>
            </TableBody>
          </Table>
        </TabPanel>
        
        <TabPanel value={tabValue} index={2}>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
            <Typography variant="h6">{t('products.detail.customerReviews')}</Typography>
            <Button variant="outlined" startIcon={<Add />}>{t('products.detail.writeReview')}</Button>
          </Box>
          
          <Box sx={{ mb: 3, display: 'flex', alignItems: 'center' }}>
            <Box sx={{ textAlign: 'center', mr: 3 }}>
              <Typography variant="h3" color="primary">{product.rating}</Typography>
              <Rating value={product.rating} readOnly precision={0.5} size="large" />
              <Typography variant="body2" color="text.secondary">
                {product.reviewCount || 0} {t('products.reviews')}
              </Typography>
            </Box>
            
            <Divider orientation="vertical" flexItem sx={{ mx: 2 }} />
            
            <Box sx={{ flex: 1 }}>
              {[5, 4, 3, 2, 1].map((rating) => (
                <Box key={rating} sx={{ display: 'flex', alignItems: 'center', mb: 0.5 }}>
                  <Typography variant="body2" sx={{ minWidth: 20 }}>{rating}</Typography>
                  <Rating value={rating} readOnly size="small" sx={{ mx: 1 }} />
                  <Box sx={{ width: '70%', bgcolor: 'background.default', borderRadius: 1, mr: 1 }}>
                    <Box
                      sx={{
                        height: 8,
                        borderRadius: 1,
                        width: `${rating === 5 ? 60 : rating === 4 ? 30 : rating === 3 ? 7 : rating === 2 ? 2 : 1}%`,
                        bgcolor: theme.palette.primary.main,
                      }}
                    />
                  </Box>
                  <Typography variant="body2" color="text.secondary">
                    {rating === 5 ? 18 : rating === 4 ? 9 : rating === 3 ? 2 : rating === 2 ? 1 : 0}
                  </Typography>
                </Box>
              ))}
            </Box>
          </Box>
          
          <Divider sx={{ my: 3 }} />
          
          {/* Kullanıcı Yorumları */}
          <Box>
            {exampleReviews.map((review) => (
              <Box key={review.id} sx={{ mb: 3, pb: 3, borderBottom: 1, borderColor: 'divider' }}>
                <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
                  <Avatar sx={{ bgcolor: theme.palette.primary.main, width: 32, height: 32, mr: 1 }}>
                    {review.user.charAt(0)}
                  </Avatar>
                  <Typography variant="subtitle1">{review.user}</Typography>
                  <Box sx={{ ml: 'auto', display: 'flex', alignItems: 'center' }}>
                    <Rating value={review.rating} readOnly size="small" />
                    <Typography variant="body2" color="text.secondary" sx={{ ml: 1 }}>
                      {review.date}
                    </Typography>
                  </Box>
                </Box>
                <Typography variant="body2">{review.comment}</Typography>
              </Box>
            ))}
          </Box>
        </TabPanel>
      </Paper>
      
      {/* Benzer Ürünler */}
      <Box sx={{ mb: 4 }}>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
          <Typography variant="h5" fontWeight={600}>{t('products.detail.similarProducts')}</Typography>
          <Button endIcon={<ArrowForward />} onClick={() => navigate('/products')}>
            {t('products.sections.viewAll')}
          </Button>
        </Box>
        
        <Grid container spacing={2}>
          {similarProducts.map((similarProduct) => (
            <Grid item xs={6} sm={3} key={similarProduct._id}>
              <Card 
                sx={{ 
                  height: '100%', 
                  display: 'flex', 
                  flexDirection: 'column',
                  transition: 'transform 0.2s',
                  '&:hover': {
                    transform: 'translateY(-5px)',
                    boxShadow: 3
                  }
                }}
                onClick={() => navigate(`/products/${similarProduct._id}`)}
              >
                <CardMedia
                  component="img"
                  height="140"
                  image={similarProduct.image}
                  alt={similarProduct.name}
                />
                <CardContent sx={{ flexGrow: 1 }}>
                  <Typography variant="body2" color="text.secondary" gutterBottom>
                    {product.category}
                  </Typography>
                  <Typography variant="subtitle1" component="div" gutterBottom noWrap>
                    {similarProduct.name}
                  </Typography>
                  <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                    <Typography variant="subtitle1" fontWeight={600} color="primary">
                      {similarProduct.formattedPrice}
                    </Typography>
                    <Rating value={similarProduct.rating} size="small" readOnly precision={0.5} />
                  </Box>
                </CardContent>
              </Card>
            </Grid>
          ))}
        </Grid>
      </Box>
    </Container>
  );
}

export default ProductDetail;
