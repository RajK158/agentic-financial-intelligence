import redis

from app.config.settings import settings

client = redis.Redis.from_url(settings.redis_url, socket_connect_timeout=2, socket_timeout=2, health_check_interval=30)
