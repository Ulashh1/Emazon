import firebase_admin
from firebase_admin import credentials, firestore
import os
import logging

# Loglama yapılandırması
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

# Firebase bağlantısı ve Firestore veritabanı için değişkenler
firebase_app = None
db = None

def init_firebase():
    """
    Firebase Admin SDK ve Firestore bağlantısını başlatır.
    """
    global firebase_app, db
    
    try:
        # Servis hesabı anahtar dosyasını kontrol et
        cred_path = os.getenv('FIREBASE_CREDENTIALS_PATH')
        
        if cred_path and os.path.exists(cred_path):
            # Servis hesabı anahtarı kullanarak kimlik doğrulama
            cred = credentials.Certificate(cred_path)
        else:
            # Default credentials kullanarak kimlik doğrulama
            cred = credentials.ApplicationDefault()
        
        # Firebase uygulamasını başlat
        firebase_app = firebase_admin.initialize_app(cred, {
            'projectId': os.getenv('FIREBASE_PROJECT_ID', 'emozon-acd64'),
        })
        
        # Firestore bağlantısını al
        db = firestore.client()
        
        logger.info("Firebase ve Firestore bağlantısı başarıyla kuruldu!")
        return db
        
    except Exception as e:
        logger.error(f"Firebase bağlantısı başarısız oldu: {str(e)}")
        raise e 