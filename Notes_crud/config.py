# import os
# from dotenv import load_dotenv

# load_dotenv()

# from sqlalchemy  import  create_engine

# # fetch supabse direct connection parameters
# USER = os.getenv("user") or "postgres"
# PASSWORD = os.getenv("password")
# HOST = os.getenv("host") or "db.ogyqwappjwcrkuqodcrx.supabase.co"
# PORT = os.getenv("port") or "5432"
# DBNAME = os.getenv("dbname") or os.getenv("database") or "postgres"

# class Config:
#     # SECRET_KEY = os.getenv("SECRET_KEY", "fallback-dev-key-change-in-prod")
#     # MAX_CONTENT_LENGTH = 1 * 1024 * 1024
#     # SEND_FILE_MAX_AGE_DEFAULT = 31536000  # 1 year in seconds for browser caching
#     # SQLALCHEMY_DATABASE_URI = f"postgresql+psycopg2://{USER}:{PASSWORD}@{HOST}:{PORT}/{DBNAME}?sslmode=require"
#     # SQLALCHEMY_TRACK_MODIFICATIONS = False

#     # engine = create_engine(SQLALCHEMY_DATABASE_URI)

#     # try:
#     #     with engine.connect() as connection:
#     #         print("Connection successful!")
#     # except Exception as e:
#     #     print(f"Failed to connect: {e}")

#     MAIL_SERVER="smtp.gmail.com"
#     MAIL_PORT=587
#     MAIL_USE_TLS=True
#     MAIL_USE_SSL=False


#     MAIL_USERNAME=os.getenv("MAIL_USERNAME")
#     MAIL_PASSWORD=os.getenv("MAIL_PASSWORD")
#     MAIL_DEFAULT_SENDER=os.getenv("MAIL_USERNAME")
#     JWT_SECRET_KEY=os.getenv("JWT_SECRET_KEY")



import os
from dotenv import load_dotenv

load_dotenv(override=True)

class Config:
    SQLALCHEMY_DATABASE_URI = os.getenv("DATABASE_URL")
    SQLALCHEMY_TRACK_MODIFICATIONS = False

    MAIL_SERVER = "smtp.gmail.com"
    MAIL_PORT = 587
    MAIL_USE_TLS = True
    MAIL_USE_SSL = False

    MAIL_USERNAME = os.getenv("MAIL_USERNAME")
    MAIL_PASSWORD = os.getenv("MAIL_PASSWORD")
    MAIL_DEFAULT_SENDER = os.getenv("MAIL_USERNAME")
    JWT_SECRET_KEY = os.getenv("JWT_SECRET_KEY")
