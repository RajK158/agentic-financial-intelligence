from pathlib import Path

from pydantic_settings import BaseSettings, SettingsConfigDict

ROOT_ENV = Path(__file__).resolve().parents[3] / ".env"


class Settings(BaseSettings):
    postgres_password: str
    database_url: str = ""
    redis_url: str = "redis://127.0.0.1:6379/0"

    model_config = SettingsConfigDict(env_file=ROOT_ENV, env_file_encoding="utf-8", extra="ignore")

    @property
    def sqlalchemy_url(self) -> str:
        if self.database_url:
            return self.database_url
        from sqlalchemy.engine import URL
        return URL.create("postgresql+psycopg", username="afip_user", password=self.postgres_password,
                          host="127.0.0.1", port=15432, database="afip_db").render_as_string(hide_password=False)


settings = Settings()
