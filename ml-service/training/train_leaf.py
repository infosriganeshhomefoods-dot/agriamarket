"""EfficientNetB0 leaf disease & deficiency training script (Chapter 11.2)."""

import json
from pathlib import Path


def train_leaf_model(data_dir: Path, models_dir: Path):
    try:
        import tensorflow as tf
        from tensorflow.keras import layers
    except ImportError as exc:
        raise RuntimeError(
            "TensorFlow is required for leaf training. Run in Google Colab or Python 3.12."
        ) from exc

    load = tf.keras.utils.image_dataset_from_directory
    train_ds = load(data_dir / "train", image_size=(224, 224), batch_size=32)
    val_ds = load(data_dir / "val", image_size=(224, 224), batch_size=32)
    class_names = list(train_ds.class_names)

    models_dir.mkdir(parents=True, exist_ok=True)
    (models_dir / "classes.json").write_text(json.dumps(class_names, indent=2), encoding="utf-8")

    base = tf.keras.applications.EfficientNetB0(
        include_top=False, weights="imagenet", pooling="avg"
    )
    base.trainable = False

    inp = layers.Input((224, 224, 3))
    x = layers.RandomFlip("horizontal")(inp)
    x = layers.RandomRotation(0.1)(x)
    x = layers.RandomContrast(0.2)(x)
    x = base(x, training=False)
    x = layers.Dropout(0.3)(x)
    model = tf.keras.Model(inp, layers.Dense(len(class_names), activation="softmax")(x))

    stop = tf.keras.callbacks.EarlyStopping(patience=4, restore_best_weights=True)
    model.compile("adam", "sparse_categorical_crossentropy", ["accuracy"])
    model.fit(train_ds, validation_data=val_ds, epochs=15, callbacks=[stop])

    base.trainable = True
    for layer in base.layers[:-30]:
        layer.trainable = False
    model.compile(
        tf.keras.optimizers.Adam(1e-5), "sparse_categorical_crossentropy", ["accuracy"]
    )
    model.fit(train_ds, validation_data=val_ds, epochs=10, callbacks=[stop])
    model.save(models_dir / "leaf.keras")
    return class_names
