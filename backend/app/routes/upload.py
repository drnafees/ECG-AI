import os
from typing import List

from fastapi import APIRouter, File, UploadFile

router = APIRouter()

UPLOAD_DIR = "uploads"
os.makedirs(UPLOAD_DIR, exist_ok=True)


def get_base_name(filename):
    return os.path.splitext(filename)[0]


@router.post("/")
async def upload_files(files: List[UploadFile] = File(...)):
    saved = {}

    for file in files:
        base = get_base_name(file.filename)
        ext = file.filename.split(".")[-1]

        path = os.path.join("uploads", f"{file.filename}")

        with open(path, "wb") as f:
            f.write(await file.read())

        saved.setdefault(base, []).append(ext)

    for base, exts in saved.items():
        if "hea" in exts and "mat" in exts:
            return {"type": "physionet", "record_path": f"uploads/{base}"}

    return {"error": "Missing .hea + .mat pair"}
