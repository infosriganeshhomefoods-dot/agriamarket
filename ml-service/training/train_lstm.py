"""Optional LSTM sequence model comparison (Chapter 11.1)."""

import numpy as np


def build_lstm(n_features: int):
    try:
        import tensorflow as tf
        from tensorflow.keras import layers
    except ImportError as exc:
        raise RuntimeError(
            "TensorFlow is not installed in this Python environment; run LSTM training in Colab or Python 3.12."
        ) from exc

    model = tf.keras.Sequential(
        [
            layers.Input((30, n_features)),
            layers.LSTM(64, return_sequences=True),
            layers.Dropout(0.2),
            layers.LSTM(32),
            layers.Dense(7),
        ]
    )
    model.compile(optimizer="adam", loss="huber")
    return model


def make_sequences(x_scaled: np.ndarray, y: np.ndarray, window: int = 30, horizon: int = 7):
    xs, ys = [], []
    for i in range(window, len(x_scaled) - horizon + 1):
        xs.append(x_scaled[i - window : i])
        ys.append(y[i : i + horizon])
    return np.asarray(xs), np.asarray(ys)
