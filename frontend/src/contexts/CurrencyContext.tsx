import React, { createContext, useContext, useCallback, useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { convertCurrency, fetchExchangeRates } from '../services/currencyService';
import { formatCurrencySync } from '../utils/formatCurrency';

// ExchangeRates tipini context'de de tanımlayalım
interface ExchangeRates {
  TRY: number;
  USD: number;
  // Diğer para birimleri eklenebilir
}

interface CurrencyContextType {
  convertPrice: (amountUSD: number) => Promise<number>;
  formatPrice: (amountUSD: number, showSymbol?: boolean) => Promise<string>;
  formatPriceSync: (amount: number, showSymbol?: boolean) => string;
  refreshRates: () => Promise<void>;
  isLoading: boolean;
  error: string | null;
}

const CurrencyContext = createContext<CurrencyContextType | undefined>(undefined);

export const CurrencyProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { i18n } = useTranslation();
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [exchangeRates, setExchangeRates] = useState<ExchangeRates | null>(null);

  // Kur bilgisini yükle
  const loadExchangeRates = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    
    try {
      const rates = await fetchExchangeRates();
      setExchangeRates(rates);
    } catch (err) {
      console.error('Kur bilgisi yüklenirken hata:', err);
      setError('Kur bilgisi yüklenirken bir hata oluştu');
    } finally {
      setIsLoading(false);
    }
  }, []);

  // Başlangıçta ve dil değiştiğinde kur bilgisini yükle
  useEffect(() => {
    loadExchangeRates();
  }, [loadExchangeRates, i18n.language]);

  // Kur bilgisini manuel olarak yenileme fonksiyonu
  const refreshRates = useCallback(async () => {
    await loadExchangeRates();
  }, [loadExchangeRates]);

  const convertPrice = useCallback(async (amountUSD: number): Promise<number> => {
    try {
      const language = i18n.language;
      const targetCurrency = language === 'tr' ? 'TRY' : 'USD';
      
      // convertCurrency fonksiyonu zaten localStorage'dan kur bilgisini kullanıyor
      return await convertCurrency(amountUSD, 'USD', targetCurrency);
    } catch (err) {
      console.error('Fiyat dönüştürme hatası:', err);
      setError('Para birimi dönüşümü sırasında bir hata oluştu');
      
      // Hata durumunda, varsayılan dönüşüm değerleri kullan
      if (i18n.language === 'tr') {
        return amountUSD * 31.0; // 1 USD = 31 TL
      }
      return amountUSD;
    }
  }, [i18n.language]);

  const formatPrice = useCallback(async (amountUSD: number, showSymbol = true): Promise<string> => {
    try {
      const convertedAmount = await convertPrice(amountUSD);
      return formatCurrencySync(convertedAmount, showSymbol);
    } catch (err) {
      console.error('Fiyat formatlama hatası:', err);
      // Hata durumunda, varsayılan formatı kullan
      return formatCurrencySync(amountUSD, showSymbol);
    }
  }, [convertPrice]);

  // Eş zamanlı fiyat formatlamak için localStorage'daki kur bilgisini kullan
  const formatPriceSync = useCallback((amount: number, showSymbol = true): string => {
    try {
      // localStorage'dan verileri çek
      const storedRates = localStorage.getItem('emozon_exchange_rates');
      if (storedRates && i18n.language === 'tr') {
        const rates = JSON.parse(storedRates);
        // TL'ye çevir
        const convertedAmount = amount * rates.TRY;
        return formatCurrencySync(convertedAmount, showSymbol);
      }
      
      // Varsayılan olarak doğrudan kullan
      return formatCurrencySync(amount, showSymbol);
    } catch (err) {
      console.error('Eş zamanlı fiyat formatlama hatası:', err);
      return formatCurrencySync(amount, showSymbol);
    }
  }, [i18n.language]);

  const value = {
    convertPrice,
    formatPrice,
    formatPriceSync,
    refreshRates,
    isLoading,
    error,
  };

  return <CurrencyContext.Provider value={value}>{children}</CurrencyContext.Provider>;
};

export const useCurrency = (): CurrencyContextType => {
  const context = useContext(CurrencyContext);
  if (context === undefined) {
    throw new Error('useCurrency must be used within a CurrencyProvider');
  }
  return context;
};

export default CurrencyContext; 