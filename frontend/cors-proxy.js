// CORS Proxy Sunucusu
const express = require('express');
const cors = require('cors');
const fetch = require('node-fetch');

const app = express();

// CORS middleware
app.use(cors({ origin: '*' }));

// Proxy endpoint
app.use('/proxy', async (req, res) => {
  try {
    const url = req.query.url;
    if (!url) {
      return res.status(400).json({ error: 'URL parametresi gerekli' });
    }

    const response = await fetch(url, {
      method: req.method,
      headers: {
        ...req.headers,
        'origin': 'https://emozon-acd64.web.app'
      },
      body: req.method !== 'GET' && req.method !== 'HEAD' ? req.body : undefined
    });

    // Response başlıklarını ayarla
    Object.entries(response.headers.raw()).forEach(([key, value]) => {
      res.set(key, value);
    });

    // CORS başlıklarını ekle
    res.header('Access-Control-Allow-Origin', '*');
    res.header('Access-Control-Allow-Methods', 'GET,PUT,POST,DELETE,OPTIONS');
    res.header('Access-Control-Allow-Headers', 'Content-Type, Authorization');

    // Yanıtı istemciye ilet
    const data = await response.buffer();
    res.status(response.status).send(data);
  } catch (error) {
    console.error('Proxy hatası:', error);
    res.status(500).json({ error: 'Proxy işlemi sırasında hata oluştu' });
  }
});

// Server'ı başlat
const PORT = process.env.PORT || 3001;
app.listen(PORT, () => {
  console.log(`CORS Proxy sunucusu port ${PORT} üzerinde çalışıyor`);
}); 