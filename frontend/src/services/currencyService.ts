import axios from 'axios';

interface ExchangeRates {
  TRY: number;
  USD: number;
  // Diğer para birimleri eklenebilir
}

// localStorage keys
const EXCHANGE_RATES_KEY = 'emozon_exchange_rates';
const LAST_FETCH_TIME_KEY = 'emozon_last_fetch_time';
const CACHE_DURATION = 1000 * 60 * 60; // 1 saat (60 dakika)

/**
 * localStorage'dan kur bilgisini al
 */
const getStoredRates = (): { rates: ExchangeRates | null, lastFetchTime: number } => {
  const storedRates = localStorage.getItem(EXCHANGE_RATES_KEY);
  const storedTime = localStorage.getItem(LAST_FETCH_TIME_KEY);
  
  return {
    rates: storedRates ? JSON.parse(storedRates) : null,
    lastFetchTime: storedTime ? parseInt(storedTime, 10) : 0
  };
};

/**
 * Kur bilgisini localStorage'a kaydet
 */
const storeRates = (rates: ExchangeRates): void => {
  const currentTime = Date.now();
  localStorage.setItem(EXCHANGE_RATES_KEY, JSON.stringify(rates));
  localStorage.setItem(LAST_FETCH_TIME_KEY, currentTime.toString());
};

/**
 * Güncel döviz kurlarını getirir
 * Exchange Rates API kullanılarak güncel kurlar alınır
 * Sonuçlar localStorage'a kaydedilir ve 60 dakika boyunca kullanılır
 */
export const fetchExchangeRates = async (): Promise<ExchangeRates> => {
  const currentTime = Date.now();
  const { rates, lastFetchTime } = getStoredRates();
  
  // Eğer localStorage'da geçerli kur bilgisi varsa kullan
  if (rates && (currentTime - lastFetchTime < CACHE_DURATION)) {
    console.log('localStorage\'dan kur bilgisi kullanılıyor:', rates);
    return rates;
  }

  try {
    console.log('Güncel döviz kuru verisi talep ediliyor...');
    
    // Exchange Rates API (Açık ve ücretsiz API)
    const response = await axios.get(
      'https://open.er-api.com/v6/latest/USD'
    );

    console.log('API yanıtı:', response.data);

    // API'den gelen veriyi dönüştürme işlemi
    if (response.data && response.data.rates) {
      const exchangeRates: ExchangeRates = {
        TRY: response.data.rates.TRY,
        USD: 1 // Sabit değer
      };
      
      console.log('Alınan kur bilgisi:', exchangeRates);
      storeRates(exchangeRates);
      return exchangeRates;
    }
    
    console.error('API yanıtı beklenen formatta değil:', response.data);
    throw new Error('Döviz kuru verisi alınamadı');
  } catch (error) {
    console.error('Döviz kuru servisi hatası:', error);
    
    // Alternatif API - Exchangerate.host
    try {
      console.log('Alternatif API deneniyor...');
      const backupResponse = await axios.get(
        'https://api.exchangerate.host/latest?base=USD&symbols=TRY,USD'
      );
      
      console.log('Alternatif API yanıtı:', backupResponse.data);
      
      if (backupResponse.data && backupResponse.data.rates) {
        const exchangeRates: ExchangeRates = {
          TRY: backupResponse.data.rates.TRY,
          USD: 1
        };
        
        console.log('Alternatif API kur bilgisi:', exchangeRates);
        storeRates(exchangeRates);
        return exchangeRates;
      }
    } catch (backupError) {
      console.error('Alternatif API de başarısız oldu:', backupError);
    }
    
    // API hatası durumunda güncel varsayılan değerler kullan
    // Eğer localStorage'da eski bir kur varsa, onu kullan
    if (rates) {
      console.log('API erişilemedi, localStorage\'daki eski kur kullanılıyor:', rates);
      return rates;
    }
    
    // Hiçbir bilgi yoksa varsayılan değerleri kullan
    const defaultRates = {
      TRY: 32.85, // Güncel USD/TRY kuru (Mayıs 2024 güncel)
      USD: 1,
    };
    
    console.log('Varsayılan kur değerleri kullanılıyor:', defaultRates);
    storeRates(defaultRates);
    return defaultRates;
  }
};

/**
 * Verilen miktarı kaynak para biriminden hedef para birimine çevirir
 * Bu fonksiyon localStorage'dan kur bilgisini kullanır
 * @param amount Dönüştürülecek miktar
 * @param fromCurrency Kaynak para birimi (varsayılan: USD)
 * @param toCurrency Hedef para birimi
 * @returns Dönüştürülmüş miktar
 */
export const convertCurrency = async (
  amount: number,
  fromCurrency: string = 'USD',
  toCurrency: string
): Promise<number> => {
  try {
    const rates = await fetchExchangeRates();
    console.log(`Dönüşüm talep edildi: ${amount} ${fromCurrency} -> ${toCurrency}`, rates);
    
    // Eğer aynı para birimiyse dönüşüm yapmaya gerek yok
    if (fromCurrency === toCurrency) {
      return amount;
    }
    
    // USD -> TRY dönüşümü
    if (fromCurrency === 'USD' && toCurrency === 'TRY') {
      const result = amount * rates.TRY;
      console.log(`Dönüşüm sonucu: ${amount} USD = ${result} TRY`);
      return result;
    }
    
    // TRY -> USD dönüşümü
    if (fromCurrency === 'TRY' && toCurrency === 'USD') {
      const result = amount / rates.TRY;
      console.log(`Dönüşüm sonucu: ${amount} TRY = ${result} USD`);
      return result;
    }
    
    // Diğer dönüşümler için USD üzerinden hesaplama yap
    console.log('Özel dönüşüm, USD üzerinden yapılıyor');
    const amountInUSD = fromCurrency === 'USD' ? amount : amount / rates[fromCurrency as keyof ExchangeRates];
    const result = amountInUSD * rates[toCurrency as keyof ExchangeRates];
    console.log(`Özel dönüşüm sonucu: ${amount} ${fromCurrency} = ${result} ${toCurrency}`);
    return result;
  } catch (error) {
    console.error('Para birimi dönüşüm hatası:', error);
    
    // Hata durumunda localStorage'dan son kur bilgisini almaya çalış
    const { rates } = getStoredRates();
    if (rates) {
      if (fromCurrency === 'USD' && toCurrency === 'TRY') {
        return amount * rates.TRY;
      } else if (fromCurrency === 'TRY' && toCurrency === 'USD') {
        return amount / rates.TRY;
      }
    }
    
    // Hiçbir bilgi yoksa varsayılan değerler kullan
    if (fromCurrency === 'USD' && toCurrency === 'TRY') {
      return amount * 32.85; // Güncel USD/TRY kuru (Mayıs 2024)
    } else if (fromCurrency === 'TRY' && toCurrency === 'USD') {
      return amount / 32.85;
    }
    
    console.log('Dönüşüm yapılamadı, orijinal değer döndürülüyor:', amount);
    return amount; // Sorun varsa orijinal miktarı döndür
  }
}; 