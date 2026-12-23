from pydantic_settings import BaseSettings, SettingsConfigDict
from typing import List


class Settings(BaseSettings):
    # Application
    app_name: str = "ShareKaro"
    app_env: str = "development"
    app_debug: bool = True
    backend_url: str = "http://localhost:8000"
    frontend_url: str = "http://localhost:5173"

    # Backend
    backend_host: str = "0.0.0.0"
    backend_port: int = 8000
    secret_key: str = "sharekaro-local-dev-secret-key-change-in-production"
    algorithm: str = "HS256"
    access_token_expire_minutes: int = 30

    # Database
    database_host: str = "localhost"
    database_port: int = 5432
    database_name: str = "sharekaro"
    database_user: str = "postgres"
    database_password: str = "postgres"

    @property
    def database_url(self) -> str:
        return (
            f"postgresql+psycopg2://{self.database_user}:{self.database_password}"
            f"@{self.database_host}:{self.database_port}/{self.database_name}"
        )

    # AI (Google Gemini) - optional
    gemini_api_key: str = ""

    # Image storage
    local_storage_path: str = "./uploads"
    max_upload_size_mb: int = 10

    # CORS
    cors_origins: List[str] = ["http://localhost:5173"]

    model_config = SettingsConfigDict(env_file=".env", env_file_encoding="utf-8", extra="ignore")


settings = Settings()