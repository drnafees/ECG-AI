import os

import pandas as pd
import wfdb

UPLOAD_DIR = "uploads"


def load_physionet(record_path: str):

    record = wfdb.rdrecord(record_path)

    df = pd.DataFrame(record.p_signal, columns=record.sig_name)

    return df


def load_csv(file_path: str):
    return pd.read_csv(file_path)


def save_upload(file):
    os.makedirs(UPLOAD_DIR, exist_ok=True)
    path = os.path.join(UPLOAD_DIR, file.filename)
    with open(path, "wb") as f:
        f.write(file.file.read())
    return path
