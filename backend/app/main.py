from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.core import get_settings
from app.infrastructure.db.base import Base
from app.infrastructure.db.session import engine
from app.presentation.api.v1.router import api_router
from app.presentation.errors import register_exception_handlers


def create_app() -> FastAPI:
    settings = get_settings()
    app = FastAPI(title=settings.app_name, version="1.0.0")

    app.add_middleware(
        CORSMiddleware,
        allow_origins=settings.cors_origins_list,
        allow_credentials=True,
        allow_methods=["*"],
        allow_headers=["*"],
    )
    register_exception_handlers(app)
    app.include_router(api_router, prefix=settings.api_v1_prefix)

    @app.get("/health")
    def healthcheck() -> dict:
        return {"status": "ok"}

    return app


app = create_app()


@app.on_event("startup")
def startup_event() -> None:
    Base.metadata.create_all(bind=engine)
