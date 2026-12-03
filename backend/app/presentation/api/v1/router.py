from fastapi import APIRouter

from app.presentation.api.v1.routers import detective, game, impact_ai, museum, passport, sport

api_router = APIRouter()
api_router.include_router(museum.router, prefix="/museum", tags=["Digital Museum"])
api_router.include_router(impact_ai.router, prefix="/impact-ai", tags=["IMPACT AI"])
api_router.include_router(detective.router, prefix="/detective", tags=["Human or AI?"])
api_router.include_router(game.router, prefix="/game", tags=["Break the Barriers"])
api_router.include_router(sport.router, prefix="/sport-advisor", tags=["Smart Sport Advisor"])
api_router.include_router(passport.router, prefix="/passport", tags=["Future Passport"])
