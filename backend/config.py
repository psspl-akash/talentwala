from pydantic_settings import BaseSettings, SettingsConfigDict

class Settings(BaseSettings):
    model_config = SettingsConfigDict(env_file=".env", env_file_encoding="utf-8", extra="ignore")

    secret_key: str = "talentwale-dev-secret-change-in-production"
    algorithm: str = "HS256"
    access_token_expire_minutes: int = 60 * 24  # 24 hours
    frontend_origin: str = "http://localhost:3000"
    database_url: str = "postgresql+asyncpg://postgres:1234@localhost:5432/talentwale"
    razorpay_key_id: str = "not_configured"
    razorpay_key_secret: str = "not_configured"
    anthropic_api_key: str = ""

settings = Settings()
