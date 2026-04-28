from app.services.ai_service import model
from fastapi import APIRouter

router = APIRouter()


@router.post("/")
def analyze(payload: dict):
    signal = payload.get("signal")

    if signal is None:
        return {"error": "No signal provided"}

    return model.predict(signal)
