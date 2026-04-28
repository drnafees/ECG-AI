from app.services.file_service import load_csv, load_physionet
from app.services.signal_service import process_ecg
from fastapi import APIRouter

router = APIRouter()


def load_data(payload: dict):
    """
    Handles both CSV and PhysioNet formats.
    """
    if payload.get("type") == "csv":
        return load_csv(payload["path"])

    elif payload.get("type") == "physionet":
        return load_physionet(payload["record_path"])

    else:
        raise ValueError("Invalid input type")


@router.post("/fetch-leads")
def fetch_leads(payload: dict):
    try:
        df = load_data(payload)
        return {"leads": df.columns.tolist()}

    except Exception as e:
        return {"error": str(e)}


@router.post("/")
def process(payload: dict):
    try:
        df = load_data(payload)

        result = process_ecg(df)

        return result

    except Exception as e:
        return {"error": str(e)}


@router.post("/full")
def process_full(payload: dict):
    try:
        df = load_data(payload)

        processed = process_ecg(df)

        return {"leads": df.columns.tolist(), "signals": processed}

    except Exception as e:
        return {"error": str(e)}
