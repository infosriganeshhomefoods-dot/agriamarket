"""Verify MongoDB Atlas connectivity (without logging credentials), local checkpoints, and MLflow."""
import json
import os
from pathlib import Path
import mlflow
from pymongo import MongoClient


def load_mongo_uri() -> str:
    env_path = Path(__file__).resolve().parents[1] / "backend" / ".env"
    if env_path.exists():
        for line in env_path.read_text(encoding="utf-8").splitlines():
            if line.strip().startswith("MONGODB_URI="):
                return line.split("=", 1)[1].strip().strip('"').strip("'")
    uri = os.environ.get("MONGODB_URI", "").strip()
    if not uri:
        raise RuntimeError("MONGODB_URI not found")
    return uri


def main() -> None:
    root = Path(__file__).resolve().parents[1]
    ckpt_dir = root / "ai" / "checkpoints"
    mlruns_dir = root / "ai" / "experiments" / "mlruns"
    ckpt_dir.mkdir(parents=True, exist_ok=True)
    mlruns_dir.mkdir(parents=True, exist_ok=True)

    # 1. MongoDB Atlas check (never print URI)
    client = MongoClient(load_mongo_uri(), serverSelectionTimeoutMS=15000)
    db = client.get_default_database()
    prices_count = db.prices.count_documents({})
    weathers_count = db.weathers.count_documents({})
    client.close()

    # 2. Local checkpoint write test
    probe_ckpt = ckpt_dir / ".probe.txt"
    probe_ckpt.write_text("ok", encoding="utf-8")
    probe_ok = probe_ckpt.read_text(encoding="utf-8") == "ok"
    probe_ckpt.unlink(missing_ok=True)

    # 3. MLflow local tracking check (SQLite backend for MLflow 3.x)
    exp_dir = root / "ai" / "experiments"
    exp_dir.mkdir(parents=True, exist_ok=True)
    mlflow_db = (exp_dir / "mlflow.db").as_posix()
    mlflow.set_tracking_uri(f"sqlite:///{mlflow_db}")
    mlflow.set_experiment("agrimarket_phase2_probe")
    with mlflow.start_run(run_name="env_probe") as run:
        mlflow.log_param("gpu_target", "RTX_3050_4GB")
        mlflow.log_metric("probe_ok", 1.0)
        run_id = run.info.run_id

    print(json.dumps({
        "mongodb_db": db.name,
        "prices_count": int(prices_count),
        "weathers_count": int(weathers_count),
        "checkpoint_write_ok": probe_ok,
        "mlflow_run_id": run_id,
    }, indent=2))


if __name__ == "__main__":
    main()
