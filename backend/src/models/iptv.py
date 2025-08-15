from src.models.user import db
from datetime import datetime

class IPTVProvider(db.Model):
    """IPTV sağlayıcı bilgilerini saklar"""
    __tablename__ = 'iptv_providers'
    
    id = db.Column(db.Integer, primary_key=True)
    name = db.Column(db.String(100), nullable=False)
    host = db.Column(db.String(255), nullable=False)
    username = db.Column(db.String(100), nullable=False)
    password = db.Column(db.String(100), nullable=False)
    port = db.Column(db.Integer, default=80)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    
    # İlişkiler
    favorites = db.relationship('Favorite', backref='provider', lazy=True, cascade='all, delete-orphan')
    
    def to_dict(self):
        return {
            'id': self.id,
            'name': self.name,
            'host': self.host,
            'username': self.username,
            'port': self.port,
            'created_at': self.created_at.isoformat() if self.created_at else None
        }

class Channel(db.Model):
    """Kanal bilgilerini saklar"""
    __tablename__ = 'channels'
    
    id = db.Column(db.Integer, primary_key=True)
    stream_id = db.Column(db.String(50), nullable=False)
    name = db.Column(db.String(255), nullable=False)
    category_id = db.Column(db.String(50))
    category_name = db.Column(db.String(100))
    logo = db.Column(db.Text)
    epg_channel_id = db.Column(db.String(100))
    provider_id = db.Column(db.Integer, db.ForeignKey('iptv_providers.id'), nullable=False)
    
    def to_dict(self):
        return {
            'id': self.id,
            'stream_id': self.stream_id,
            'name': self.name,
            'category_id': self.category_id,
            'category_name': self.category_name,
            'logo': self.logo,
            'epg_channel_id': self.epg_channel_id,
            'provider_id': self.provider_id
        }

class Movie(db.Model):
    """Film bilgilerini saklar"""
    __tablename__ = 'movies'
    
    id = db.Column(db.Integer, primary_key=True)
    stream_id = db.Column(db.String(50), nullable=False)
    name = db.Column(db.String(255), nullable=False)
    category_id = db.Column(db.String(50))
    category_name = db.Column(db.String(100))
    cover = db.Column(db.Text)
    plot = db.Column(db.Text)
    cast = db.Column(db.Text)
    director = db.Column(db.String(255))
    genre = db.Column(db.String(255))
    release_date = db.Column(db.String(20))
    duration = db.Column(db.String(20))
    rating = db.Column(db.String(10))
    provider_id = db.Column(db.Integer, db.ForeignKey('iptv_providers.id'), nullable=False)
    
    def to_dict(self):
        return {
            'id': self.id,
            'stream_id': self.stream_id,
            'name': self.name,
            'category_id': self.category_id,
            'category_name': self.category_name,
            'cover': self.cover,
            'plot': self.plot,
            'cast': self.cast,
            'director': self.director,
            'genre': self.genre,
            'release_date': self.release_date,
            'duration': self.duration,
            'rating': self.rating,
            'provider_id': self.provider_id
        }

class Series(db.Model):
    """Dizi bilgilerini saklar"""
    __tablename__ = 'series'
    
    id = db.Column(db.Integer, primary_key=True)
    series_id = db.Column(db.String(50), nullable=False)
    name = db.Column(db.String(255), nullable=False)
    category_id = db.Column(db.String(50))
    category_name = db.Column(db.String(100))
    cover = db.Column(db.Text)
    plot = db.Column(db.Text)
    cast = db.Column(db.Text)
    director = db.Column(db.String(255))
    genre = db.Column(db.String(255))
    release_date = db.Column(db.String(20))
    rating = db.Column(db.String(10))
    provider_id = db.Column(db.Integer, db.ForeignKey('iptv_providers.id'), nullable=False)
    
    def to_dict(self):
        return {
            'id': self.id,
            'series_id': self.series_id,
            'name': self.name,
            'category_id': self.category_id,
            'category_name': self.category_name,
            'cover': self.cover,
            'plot': self.plot,
            'cast': self.cast,
            'director': self.director,
            'genre': self.genre,
            'release_date': self.release_date,
            'rating': self.rating,
            'provider_id': self.provider_id
        }

class Favorite(db.Model):
    """Favori listelerini saklar"""
    __tablename__ = 'favorites'
    
    id = db.Column(db.Integer, primary_key=True)
    provider_id = db.Column(db.Integer, db.ForeignKey('iptv_providers.id'), nullable=False)
    content_type = db.Column(db.String(20), nullable=False)  # 'channel', 'movie', 'series'
    content_id = db.Column(db.String(50), nullable=False)  # stream_id veya series_id
    content_name = db.Column(db.String(255), nullable=False)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    
    def to_dict(self):
        return {
            'id': self.id,
            'provider_id': self.provider_id,
            'content_type': self.content_type,
            'content_id': self.content_id,
            'content_name': self.content_name,
            'created_at': self.created_at.isoformat() if self.created_at else None
        }

