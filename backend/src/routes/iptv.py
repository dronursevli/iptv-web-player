from flask import Blueprint, jsonify, request, session
from flask_cors import cross_origin
from src.models.iptv import IPTVProvider, Channel, Movie, Series, Favorite, db
from src.services.xtream_api import XtreamAPI
import json

iptv_bp = Blueprint('iptv', __name__)

@iptv_bp.route('/test-connection', methods=['POST'])
@cross_origin()
def test_connection():
    """IPTV sağlayıcı bağlantısını test eder"""
    try:
        data = request.json
        host = data.get('host', '').strip()
        username = data.get('username', '').strip()
        password = data.get('password', '').strip()
        port = data.get('port')  # İsteğe bağlı
        
        if not all([host, username, password]):
            return jsonify({
                'success': False,
                'message': 'Host, kullanıcı adı ve şifre gerekli'
            }), 400
        
        # Port varsa int'e çevir
        if port:
            try:
                port = int(port)
            except (ValueError, TypeError):
                port = None
        
        # Xtream API ile bağlantıyı test et
        api = XtreamAPI(host, username, password, port)
        success, result = api.test_connection()
        
        if success:
            # Başarılı bağlantı durumunda session'a kaydet
            session['iptv_config'] = {
                'host': host,
                'username': username,
                'password': password,
                'port': port
            }
            
            return jsonify({
                'success': True,
                'message': 'Bağlantı başarılı',
                'user_info': result.get('user_info', {})
            })
        else:
            return jsonify({
                'success': False,
                'message': result.get('message', 'Bağlantı başarısız')
            }), 400
            
    except Exception as e:
        return jsonify({
            'success': False,
            'message': f'Hata: {str(e)}'
        }), 500

@iptv_bp.route('/providers', methods=['POST'])
@cross_origin()
def save_provider():
    """IPTV sağlayıcı bilgilerini kaydeder"""
    try:
        data = request.json
        name = data.get('name', '').strip()
        host = data.get('host', '').strip()
        username = data.get('username', '').strip()
        password = data.get('password', '').strip()
        port = data.get('port')  # İsteğe bağlı
        
        if not all([name, host, username, password]):
            return jsonify({
                'success': False,
                'message': 'Ad, host, kullanıcı adı ve şifre gerekli'
            }), 400
        
        # Port varsa int'e çevir
        if port:
            try:
                port = int(port)
            except (ValueError, TypeError):
                port = None
        
        # Önce bağlantıyı test et
        api = XtreamAPI(host, username, password, port)
        success, result = api.test_connection()
        
        if not success:
            return jsonify({
                'success': False,
                'message': 'Bağlantı test edilemedi'
            }), 400
        
        # Sağlayıcıyı kaydet
        provider = IPTVProvider(
            name=name,
            host=host,
            username=username,
            password=password,
            port=port or 80  # Default port
        )
        
        db.session.add(provider)
        db.session.commit()
        
        return jsonify({
            'success': True,
            'message': 'Sağlayıcı başarıyla kaydedildi',
            'provider': provider.to_dict()
        })
        
    except Exception as e:
        db.session.rollback()
        return jsonify({
            'success': False,
            'message': f'Hata: {str(e)}'
        }), 500

@iptv_bp.route('/providers', methods=['GET'])
@cross_origin()
def get_providers():
    """Kayıtlı IPTV sağlayıcılarını getirir"""
    try:
        providers = IPTVProvider.query.all()
        return jsonify({
            'success': True,
            'providers': [provider.to_dict() for provider in providers]
        })
    except Exception as e:
        return jsonify({
            'success': False,
            'message': f'Hata: {str(e)}'
        }), 500

@iptv_bp.route('/providers/<int:provider_id>', methods=['DELETE'])
@cross_origin()
def delete_provider(provider_id):
    """IPTV sağlayıcısını siler"""
    try:
        provider = IPTVProvider.query.get_or_404(provider_id)
        db.session.delete(provider)
        db.session.commit()
        
        return jsonify({
            'success': True,
            'message': 'Sağlayıcı başarıyla silindi'
        })
    except Exception as e:
        db.session.rollback()
        return jsonify({
            'success': False,
            'message': f'Hata: {str(e)}'
        }), 500

@iptv_bp.route('/channels', methods=['GET'])
@cross_origin()
def get_channels():
    """Canlı TV kanallarını getirir"""
    try:
        # Session'dan IPTV config'i al
        iptv_config = session.get('iptv_config')
        if not iptv_config:
            return jsonify({
                'success': False,
                'message': 'IPTV bağlantısı yapılmamış'
            }), 400
        
        category_id = request.args.get('category_id')
        
        api = XtreamAPI(
            iptv_config['host'],
            iptv_config['username'],
            iptv_config['password'],
            iptv_config['port']
        )
        
        success, channels = api.get_live_streams(category_id)
        
        if success:
            return jsonify({
                'success': True,
                'channels': channels
            })
        else:
            return jsonify({
                'success': False,
                'message': 'Kanallar getirilemedi'
            }), 500
            
    except Exception as e:
        return jsonify({
            'success': False,
            'message': f'Hata: {str(e)}'
        }), 500

@iptv_bp.route('/categories/live', methods=['GET'])
@cross_origin()
def get_live_categories():
    """Canlı TV kategorilerini getirir"""
    try:
        iptv_config = session.get('iptv_config')
        if not iptv_config:
            return jsonify({
                'success': False,
                'message': 'IPTV bağlantısı yapılmamış'
            }), 400
        
        api = XtreamAPI(
            iptv_config['host'],
            iptv_config['username'],
            iptv_config['password'],
            iptv_config['port']
        )
        
        success, categories = api.get_live_categories()
        
        if success:
            return jsonify({
                'success': True,
                'categories': categories
            })
        else:
            return jsonify({
                'success': False,
                'message': 'Kategoriler getirilemedi'
            }), 500
            
    except Exception as e:
        return jsonify({
            'success': False,
            'message': f'Hata: {str(e)}'
        }), 500

@iptv_bp.route('/movies', methods=['GET'])
@cross_origin()
def get_movies():
    """Filmleri getirir"""
    try:
        iptv_config = session.get('iptv_config')
        if not iptv_config:
            return jsonify({
                'success': False,
                'message': 'IPTV bağlantısı yapılmamış'
            }), 400
        
        category_id = request.args.get('category_id')
        
        api = XtreamAPI(
            iptv_config['host'],
            iptv_config['username'],
            iptv_config['password'],
            iptv_config['port']
        )
        
        success, movies = api.get_vod_streams(category_id)
        
        if success:
            return jsonify({
                'success': True,
                'movies': movies
            })
        else:
            return jsonify({
                'success': False,
                'message': 'Filmler getirilemedi'
            }), 500
            
    except Exception as e:
        return jsonify({
            'success': False,
            'message': f'Hata: {str(e)}'
        }), 500

@iptv_bp.route('/categories/vod', methods=['GET'])
@cross_origin()
def get_vod_categories():
    """Film kategorilerini getirir"""
    try:
        iptv_config = session.get('iptv_config')
        if not iptv_config:
            return jsonify({
                'success': False,
                'message': 'IPTV bağlantısı yapılmamış'
            }), 400
        
        api = XtreamAPI(
            iptv_config['host'],
            iptv_config['username'],
            iptv_config['password'],
            iptv_config['port']
        )
        
        success, categories = api.get_vod_categories()
        
        if success:
            return jsonify({
                'success': True,
                'categories': categories
            })
        else:
            return jsonify({
                'success': False,
                'message': 'Kategoriler getirilemedi'
            }), 500
            
    except Exception as e:
        return jsonify({
            'success': False,
            'message': f'Hata: {str(e)}'
        }), 500

@iptv_bp.route('/series', methods=['GET'])
@cross_origin()
def get_series():
    """Dizileri getirir"""
    try:
        iptv_config = session.get('iptv_config')
        if not iptv_config:
            return jsonify({
                'success': False,
                'message': 'IPTV bağlantısı yapılmamış'
            }), 400
        
        category_id = request.args.get('category_id')
        
        api = XtreamAPI(
            iptv_config['host'],
            iptv_config['username'],
            iptv_config['password'],
            iptv_config['port']
        )
        
        success, series = api.get_series(category_id)
        
        if success:
            return jsonify({
                'success': True,
                'series': series
            })
        else:
            return jsonify({
                'success': False,
                'message': 'Diziler getirilemedi'
            }), 500
            
    except Exception as e:
        return jsonify({
            'success': False,
            'message': f'Hata: {str(e)}'
        }), 500

@iptv_bp.route('/categories/series', methods=['GET'])
@cross_origin()
def get_series_categories():
    """Dizi kategorilerini getirir"""
    try:
        iptv_config = session.get('iptv_config')
        if not iptv_config:
            return jsonify({
                'success': False,
                'message': 'IPTV bağlantısı yapılmamış'
            }), 400
        
        api = XtreamAPI(
            iptv_config['host'],
            iptv_config['username'],
            iptv_config['password'],
            iptv_config['port']
        )
        
        success, categories = api.get_series_categories()
        
        if success:
            return jsonify({
                'success': True,
                'categories': categories
            })
        else:
            return jsonify({
                'success': False,
                'message': 'Kategoriler getirilemedi'
            }), 500
            
    except Exception as e:
        return jsonify({
            'success': False,
            'message': f'Hata: {str(e)}'
        }), 500

@iptv_bp.route('/stream-url', methods=['POST'])
@cross_origin()
def get_stream_url():
    """İçerik için akış URL'si oluşturur"""
    try:
        iptv_config = session.get('iptv_config')
        if not iptv_config:
            return jsonify({
                'success': False,
                'message': 'IPTV bağlantısı yapılmamış'
            }), 400
        
        data = request.json
        content_type = data.get('type')  # 'live', 'movie', 'series'
        stream_id = data.get('stream_id')
        extension = data.get('extension', 'ts' if content_type == 'live' else 'mp4')
        
        if not all([content_type, stream_id]):
            return jsonify({
                'success': False,
                'message': 'İçerik türü ve stream ID gerekli'
            }), 400
        
        api = XtreamAPI(
            iptv_config['host'],
            iptv_config['username'],
            iptv_config['password'],
            iptv_config['port']
        )
        
        if content_type == 'live':
            url = api.get_live_stream_url(stream_id, extension)
        elif content_type == 'movie':
            url = api.get_movie_stream_url(stream_id, extension)
        elif content_type == 'series':
            url = api.get_series_stream_url(stream_id, extension)
        else:
            return jsonify({
                'success': False,
                'message': 'Geçersiz içerik türü'
            }), 400
        
        return jsonify({
            'success': True,
            'stream_url': url
        })
        
    except Exception as e:
        return jsonify({
            'success': False,
            'message': f'Hata: {str(e)}'
        }), 500

@iptv_bp.route('/favorites', methods=['GET'])
@cross_origin()
def get_favorites():
    """Favori listesini getirir"""
    try:
        favorites = Favorite.query.all()
        return jsonify({
            'success': True,
            'favorites': [favorite.to_dict() for favorite in favorites]
        })
    except Exception as e:
        return jsonify({
            'success': False,
            'message': f'Hata: {str(e)}'
        }), 500

@iptv_bp.route('/favorites', methods=['POST'])
@cross_origin()
def add_favorite():
    """Favorilere ekler"""
    try:
        data = request.json
        provider_id = data.get('provider_id', 1)  # Varsayılan provider
        content_type = data.get('content_type')
        content_id = data.get('content_id')
        content_name = data.get('content_name')
        
        if not all([content_type, content_id, content_name]):
            return jsonify({
                'success': False,
                'message': 'Tüm alanlar gerekli'
            }), 400
        
        # Zaten favoride mi kontrol et
        existing = Favorite.query.filter_by(
            provider_id=provider_id,
            content_type=content_type,
            content_id=content_id
        ).first()
        
        if existing:
            return jsonify({
                'success': False,
                'message': 'Bu içerik zaten favorilerde'
            }), 400
        
        favorite = Favorite(
            provider_id=provider_id,
            content_type=content_type,
            content_id=content_id,
            content_name=content_name
        )
        
        db.session.add(favorite)
        db.session.commit()
        
        return jsonify({
            'success': True,
            'message': 'Favorilere eklendi',
            'favorite': favorite.to_dict()
        })
        
    except Exception as e:
        db.session.rollback()
        return jsonify({
            'success': False,
            'message': f'Hata: {str(e)}'
        }), 500

@iptv_bp.route('/favorites/<int:favorite_id>', methods=['DELETE'])
@cross_origin()
def remove_favorite(favorite_id):
    """Favorilerden çıkarır"""
    try:
        favorite = Favorite.query.get_or_404(favorite_id)
        db.session.delete(favorite)
        db.session.commit()
        
        return jsonify({
            'success': True,
            'message': 'Favorilerden çıkarıldı'
        })
    except Exception as e:
        db.session.rollback()
        return jsonify({
            'success': False,
            'message': f'Hata: {str(e)}'
        }), 500

