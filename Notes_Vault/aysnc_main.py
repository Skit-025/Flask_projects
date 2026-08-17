import os
import asyncio
import re
from sqlalchemy import text
from dotenv import load_dotenv
from sqlalchemy.ext.asyncio import create_async_engine

load_dotenv()

async def async_main() -> None:
    # Replace driver prefix with asyncpg
    engine = create_async_engine(
        re.sub(r'^postgresql:', 'postgresql+asyncpg:', os.getenv('DATABASE_URL')),
        echo=True
    )
    async with engine.connect() as conn:
        result = await conn.execute(text("select 'hello world'"))
        print(result.fetchall())
    await engine.dispose()

# ✅ Only call it here when running this file directly
if __name__ == "__main__":
    asyncio.run(async_main())
