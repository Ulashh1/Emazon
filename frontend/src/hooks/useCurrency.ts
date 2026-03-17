import { useState, useEffect, useCallback } from 'react';
import { useTranslation } from 'react-i18next';
import { convertCurrency } from '../services/currencyService';
import { formatCurrencySync } from '../utils/formatCurrency';

/**
 * Para birimi dönüşümü ve formatlaması için hook
 */
export const useCurrency = () => {
  const { i18n } = useTranslation();
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  
  // Dönüştürülmüş fiyatların önbelleği
  const [cache, setCache] = useState<Record<string, number>>({});
  
  /**
   * USD cinsinden bir değeri, mevcut dile göre dönüştürür
   */
  const convertToCurrency = useCallback(async (amountUSD: number): Promise<number> => {
    const language = i18n.language;
    const cacheKey = `${amountUSD}_${language}`;
    
    // Önbellekte varsa, önbellekten al
    if (cache[cacheKey] !== undefined) {
      return cache[cacheKey];
    }
    
    setIsLoading(true);
    setError(null);
    
    try {
      const targetCurrency = language === 'tr' ? 'TRY' : 'USD';
      const convertedAmount = await convertCurrency(amountUSD, 'USD', targetCurrency);
      
      // Önbelleğe ekle
      setCache(prevCache => ({
        ...prevCache,
        [cacheKey]: convertedAmount
      }));
      
      return convertedAmount;
    } catch (err) {
      setError('Para birimi dönüşümü sırasında bir hata oluştu');
      // Hata durumunda, varsayılan dönüşüm değerleri kullan
      if (language === 'tr') {
        return amountUSD * 31.0; // 1 USD = 31 TL
      }
      return amountUSD;
    } finally {
      setIsLoading(false);
    }
  }, [i18n.language, cache]);
  
  /**
   * USD cinsinden bir değeri, mevcut dile göre dönüştürür ve formatlar
   */
  const formatPrice = useCallback(async (amountUSD: number, showSymbol = true): Promise<string> => {
    try {
      const convertedAmount = await convertToCurrency(amountUSD);
      return formatCurrencySync(convertedAmount, showSymbol);
    } catch (err) {
      // Hata durumunda, varsayılan formatı kullan
      return formatCurrencySync(amountUSD, showSymbol);
    }
  }, [convertToCurrency]);
  
  /**
   * Senkron format (dönüşüm yapmadan, sadece formatlama)
   */
  const formatPriceSync = useCallback((amount: number, showSymbol = true): string => {
    return formatCurrencySync(amount, showSymbol);
  }, []);
  
  // Dil değiştiğinde önbelleği temizle
  useEffect(() => {
    setCache({});
  }, [i18n.language]);
  
  return {
    convertToCurrency,
    formatPrice,
    formatPriceSync,
    isLoading,
    error,
  };
};

export default useCurrency; 