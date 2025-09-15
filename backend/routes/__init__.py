# Routes package initialization
from .auth import auth_bp
from .od import od_bp
from .admin import admin_bp

__all__ = ['auth_bp', 'od_bp', 'admin_bp']