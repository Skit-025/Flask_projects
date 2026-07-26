import os
from dotenv import load_dotenv

load_dotenv()

class Config:
    SECRET_KEY = os.getenv("SECRET_KEY", "fallback-dev-key-change-in-prod")
    MAX_CONTENT_LENGTH = 1 * 1024 * 1024
    SEND_FILE_MAX_AGE_DEFAULT = 31536000  # 1 year in seconds for browser caching
    SQLALCHEMY_DATABASE_URI = (f"postgresql://postgres:{os.getenv('DB_PASSWORD')}@localhost:5432/notes_crud")
    SQLALCHEMY_TRACK_MODIFICATIONS = False

    MAIL_SERVER="smtp.gmail.com"
    MAIL_PORT=587
    MAIL_USE_TLS=True
    MAIL_USE_SSL=False


    MAIL_USERNAME=os.getenv("MAIL_USERNAME")
    MAIL_PASSWORD=os.getenv("MAIL_PASSWORD")
    MAIL_DEFAULT_SENDER=os.getenv("MAIL_USERNAME")
    JWT_SECRET_KEY=os.getenv("JWT_SECRET_KEY")