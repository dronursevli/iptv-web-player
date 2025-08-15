import requests
import json
from typing import Dict, List, Optional, Tuple
from urllib.parse import urljoin, urlparse

class XtreamAPI:
    """Xtream Codes API ile iletişim kurmak için servis sınıfı"""
    
    def __init__(self, host: str, username: str, password: str, port: Optional[int] = None):
        self.username = username
        self.password = password
        
        # Host URL'sini parse et
        if not host.startswith(('http://', 'https://')):
            host = 'http://' + host
        
        parsed_url = urlparse(host)
        
        # Port numarasını belirle
        if port is not None:
            # Açık olarak port verilmişse onu kullan
            self.port = port
        elif parsed_url.port is not None:
            # URL'de port varsa onu kullan
            self.port = parsed_url.port
        else:
            # Default port kullan
            self.port = 443 if parsed_url.scheme == 'https' else 80
        
        # Base URL'i oluştur
        if parsed_url.port is not None or port is not None:
            # URL'de zaten port varsa veya açık olarak port verildiyse
            self.base_url = f"{parsed_url.scheme}://{parsed_url.hostname}:{self.port}"
        else:
            # Port yoksa default portları kullan
            self.base_url = f"{parsed_url.scheme}://{parsed_url.hostname}"
        
        self.session = requests.Session()
        self.session.timeout = 30
        
    def _make_request(self, endpoint: str, params: Dict = None) -> Tuple[bool, Optional[Dict]]:
        """API isteği yapar ve sonucu döndürür"""
        try:
            url = f"{self.base_url}/{endpoint}"
            if params is None:
                params = {}
            
            # Temel kimlik doğrulama parametrelerini ekle
            params.update({
                'username': self.username,
                'password': self.password
            })
            
            response = self.session.get(url, params=params)
            response.raise_for_status()
            
            # JSON yanıtını kontrol et
            try:
                data = response.json()
                return True, data
            except json.JSONDecodeError:
                return False, {'error': 'Geçersiz JSON yanıtı'}
                
        except requests.exceptions.RequestException as e:
            return False, {'error': f'API isteği başarısız: {str(e)}'}
    
    def test_connection(self) -> Tuple[bool, Dict]:
        """Bağlantıyı test eder"""
        success, data = self._make_request('player_api.php', {'action': 'get_account_info'})
        
        if success and data and 'user_info' in data:
            return True, {
                'status': 'success',
                'message': 'Bağlantı başarılı',
                'user_info': data['user_info']
            }
        else:
            return False, {
                'status': 'error',
                'message': 'Bağlantı başarısız',
                'error': data.get('error', 'Bilinmeyen hata') if data else 'Yanıt alınamadı'
            }
    
    def get_live_categories(self) -> Tuple[bool, List[Dict]]:
        """Canlı TV kategorilerini getirir"""
        success, data = self._make_request('player_api.php', {'action': 'get_live_categories'})
        
        if success and isinstance(data, list):
            return True, data
        else:
            return False, []
    
    def get_live_streams(self, category_id: str = None) -> Tuple[bool, List[Dict]]:
        """Canlı TV kanallarını getirir"""
        params = {'action': 'get_live_streams'}
        if category_id:
            params['category_id'] = category_id
            
        success, data = self._make_request('player_api.php', params)
        
        if success and isinstance(data, list):
            return True, data
        else:
            return False, []
    
    def get_vod_categories(self) -> Tuple[bool, List[Dict]]:
        """VOD (film) kategorilerini getirir"""
        success, data = self._make_request('player_api.php', {'action': 'get_vod_categories'})
        
        if success and isinstance(data, list):
            return True, data
        else:
            return False, []
    
    def get_vod_streams(self, category_id: str = None) -> Tuple[bool, List[Dict]]:
        """VOD (film) listesini getirir"""
        params = {'action': 'get_vod_streams'}
        if category_id:
            params['category_id'] = category_id
            
        success, data = self._make_request('player_api.php', params)
        
        if success and isinstance(data, list):
            return True, data
        else:
            return False, []
    
    def get_series_categories(self) -> Tuple[bool, List[Dict]]:
        """Dizi kategorilerini getirir"""
        success, data = self._make_request('player_api.php', {'action': 'get_series_categories'})
        
        if success and isinstance(data, list):
            return True, data
        else:
            return False, []
    
    def get_series(self, category_id: str = None) -> Tuple[bool, List[Dict]]:
        """Dizi listesini getirir"""
        params = {'action': 'get_series'}
        if category_id:
            params['category_id'] = category_id
            
        success, data = self._make_request('player_api.php', params)
        
        if success and isinstance(data, list):
            return True, data
        else:
            return False, []
    
    def get_series_info(self, series_id: str) -> Tuple[bool, Dict]:
        """Dizi detaylarını getirir"""
        success, data = self._make_request('player_api.php', {
            'action': 'get_series_info',
            'series_id': series_id
        })
        
        if success and data:
            return True, data
        else:
            return False, {}
    
    def get_vod_info(self, vod_id: str) -> Tuple[bool, Dict]:
        """Film detaylarını getirir"""
        success, data = self._make_request('player_api.php', {
            'action': 'get_vod_info',
            'vod_id': vod_id
        })
        
        if success and data:
            return True, data
        else:
            return False, {}
    
    def get_live_stream_url(self, stream_id: str, extension: str = 'ts') -> str:
        """Canlı yayın URL'sini oluşturur"""
        return f"{self.base_url}/live/{self.username}/{self.password}/{stream_id}.{extension}"
    
    def get_movie_stream_url(self, stream_id: str, extension: str = 'mp4') -> str:
        """Film akış URL'sini oluşturur"""
        return f"{self.base_url}/movie/{self.username}/{self.password}/{stream_id}.{extension}"
    
    def get_series_stream_url(self, stream_id: str, extension: str = 'mp4') -> str:
        """Dizi bölümü akış URL'sini oluşturur"""
        return f"{self.base_url}/series/{self.username}/{self.password}/{stream_id}.{extension}"
    
    def get_epg(self, stream_id: str) -> Tuple[bool, Dict]:
        """EPG (Elektronik Program Rehberi) bilgilerini getirir"""
        success, data = self._make_request('player_api.php', {
            'action': 'get_short_epg',
            'stream_id': stream_id,
            'limit': 100
        })
        
        if success and data:
            return True, data
        else:
            return False, {}

