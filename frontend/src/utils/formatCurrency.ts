import i18n from '../i18n';
import { convertCurrency } from '../services/currencyService';

// Dönüştürülmüş fiyatların önbelleği
const cachedConversions: Record<string, number> = {};

/**
 * Dile göre para birimi formatlaması yapar ve döviz kuru dönüşümü uygular
 * @param amount Formatlanacak miktar (USD olarak)
 * @param showSymbol Para birimi sembolünün gösterilip gösterilmeyeceği
 * @returns Formatlanmış para birimi
 */
export const formatCurrency = async (
  amount: number, 
  showSymbol: boolean = true
): Promise<string> => {
  const language = i18n.language;
  const resources = i18n.getResourceBundle(language, 'translation');
  
  let convertedAmount = amount;
  const cacheKey = `${amount}_${language}`;
  
  try {
    // Önbellekte varsa kullan, yoksa dönüşüm yap
    if (cachedConversions[cacheKey] !== undefined) {
      convertedAmount = cachedConversions[cacheKey];
    } else {
      // USD'den hedef para birimine dönüşüm yap
      const targetCurrency = language === 'tr' ? 'TRY' : 'USD';
      convertedAmount = await convertCurrency(amount, 'USD', targetCurrency);
      cachedConversions[cacheKey] = convertedAmount;
    }
  } catch (error) {
    console.error('Para birimi dönüşüm hatası:', error);
    // Hata durumunda orijinal miktarı kullan
  }
  
  // Formatlama seçenekleri - 2 ondalık basamak
  const formatOptions = {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  };
  
  // Dile göre para birimi ve formatlamayı ayarla
  switch (language) {
    case 'tr':
      // Türkçe için ₺ sembolü ve Türk Lirası formatı (1.234,56 ₺)
      return convertedAmount.toLocaleString('tr-TR', formatOptions) + (showSymbol ? ` ${resources.common.currency.symbol}` : '');
    
    case 'en':
    default:
      // İngilizce için $ sembolü ve Amerikan Doları formatı ($1,234.56)
      return (showSymbol ? `${resources.common.currency.symbol}` : '') + convertedAmount.toLocaleString('en-US', formatOptions);
  }
};

// Eş zamanlı (non-async) versiyon - dönüşümsüz, anlık kullanım için
export const formatCurrencySync = (
  amount: number, 
  showSymbol: boolean = true
): string => {
  const language = i18n.language;
  const resources = i18n.getResourceBundle(language, 'translation');
  
  // Formatlama seçenekleri - 2 ondalık basamak
  const formatOptions = {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  };
  
  // Dile göre para birimi ve formatlamayı ayarla
  switch (language) {
    case 'tr':
      // Türkçe için ₺ sembolü ve Türk Lirası formatı (1.234,56 ₺)
      return amount.toLocaleString('tr-TR', formatOptions) + (showSymbol ? ` ${resources.common.currency.symbol}` : '');
    
    case 'en':
    default:
      // İngilizce için $ sembolü ve Amerikan Doları formatı ($1,234.56)
      return (showSymbol ? `${resources.common.currency.symbol}` : '') + amount.toLocaleString('en-US', formatOptions);
  }
};

/**
 * Fiyatın indirimli olup olmadığını kontrol eder
 * @param price Güncel fiyat
 * @param originalPrice Orijinal fiyat (varsa)
 * @returns İndirim yüzdesi, indirim yoksa 0
 */
export const calculateDiscountPercentage = (price: number, originalPrice?: number): number => {
  if (!originalPrice || originalPrice <= price) return 0;
  return Math.round(((originalPrice - price) / originalPrice) * 100);
}; 