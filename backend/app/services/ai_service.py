import numpy as np


class ECGModel:
    def __init__(self):
        # placeholder
        pass

    def predict(self, signal):
        # fake inference
        prob = np.random.rand()

        if prob > 0.5:
            return {
                "label": "Arrhythmia",
                "confidence": float(prob),
                "segments": [[100, 200], [400, 500]],
            }
        else:
            return {"label": "Normal", "confidence": float(1 - prob), "segments": []}


model = ECGModel()
