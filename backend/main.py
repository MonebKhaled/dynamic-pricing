from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from .routes.plu_routes import router as plu_router
from .routes.pricing_routes import router as pricing_router


def create_app() -> FastAPI:
    app = FastAPI(title="EEG Dynamic Pricing Demo API")

    app.add_middleware(
        CORSMiddleware,
        allow_origins=["http://localhost:5173", "http://localhost:3000", "*"],
        allow_credentials=True,
        allow_methods=["*"],
        allow_headers=["*"],
    )

    @app.get("/health")
    async def health_check() -> dict:
        return {"status": "ok"}

    app.include_router(plu_router, prefix="/plu", tags=["plu"])
    app.include_router(pricing_router, prefix="/pricing", tags=["pricing"])

    return app


app = create_app()
