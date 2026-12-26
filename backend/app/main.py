from fastapi import FastAPI
from fastapi.responses import JSONResponse
from redis.exceptions import RedisError
from sqlalchemy import text
from sqlalchemy.exc import SQLAlchemyError

from app.auth.routes import router as auth_router
from app.database.session import engine
from app.cache.redis import client as redis_client
from app.users.routes import router as users_router
from app.users.onboarding_routes import router as onboarding_router
from app.users.workspace_routes import router as workspace_router

app = FastAPI(
    title="AFIP API",
    description="Agentic Financial Intelligence Platform",
    version="0.1.0"
)
app.include_router(auth_router, prefix="/api/v1")
app.include_router(users_router, prefix="/api/v1")
app.include_router(onboarding_router, prefix="/api/v1")
app.include_router(workspace_router, prefix="/api/v1")


@app.get("/")
def root():
    return {"message": "Welcome to AFIP API"}


@app.get("/health/live")
def health_check():
    return {"status": "healthy"}


@app.get("/health/ready")
def readiness_check():
    postgresql_status = "healthy"
    redis_status = "healthy"

    try:
        with engine.connect() as connection:
            connection.execute(text("SELECT 1"))
    except SQLAlchemyError:
        postgresql_status = "unavailable"

    try:
        redis_client.ping()
    except RedisError:
        redis_status = "unavailable"

    is_ready = postgresql_status == "healthy" and redis_status == "healthy"
    return JSONResponse(
        status_code=200 if is_ready else 503,
        content={
            "status": "ready" if is_ready else "unavailable",
            "dependencies": {
                "postgresql": {"status": postgresql_status},
                "redis": {"status": redis_status},
            },
        },
    )
