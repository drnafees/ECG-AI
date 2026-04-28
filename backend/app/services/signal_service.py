import neurokit2 as nk
import numpy as np
from scipy.signal import butter, filtfilt


def bandpass_filter(signal, low=0.5, high=40, fs=250):
    nyq = 0.5 * fs
    b, a = butter(3, [low / nyq, high / nyq], btype="band")
    return filtfilt(b, a, signal)


def process_ecg(df, fs=250):
    processed = {}

    for col in df.columns:
        filtered = bandpass_filter(df[col].values, fs=fs)
        _, rpeaks = nk.ecg_peaks(filtered, sampling_rate=fs)

        processed[col] = {
            "signal": filtered.tolist(),
            "rpeaks": rpeaks["ECG_R_Peaks"].tolist(),
        }

    return processed
