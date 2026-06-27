from pydantic_settings import BaseSettings

class Settings(BaseSettings):
    database_url: str = "postgresql+asyncpg://postgres:password@localhost:5432/highroller"
    clerk_secret_key: str = ""
    clerk_publishable_key: str = ""
    mux_token_id: str = ""
    mux_token_secret: str = ""
    stripe_secret_key: str = ""
    stripe_webhook_secret: str = ""
    stripe_subscription_price_id: str = ""
    stripe_platform_monthly_price_id: str = ""
    stripe_platform_annual_price_id: str = ""
    platform_affiliate_cut: float = 0.15  # 15% cut on affiliate clicks
    frontend_url: str = "http://localhost:3000"
    redis_url: str = "redis://localhost:6379"

    class Config:
        env_file = ".env"

settings = Settings()
