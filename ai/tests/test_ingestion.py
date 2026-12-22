from pathlib import Path
from ingestion.agmarknet_client import load_agmarknet_csvs
from ingestion.datagov_client import DataGovClient
from ingestion.mandi_discovery import discover_ap_mandis
from ingestion.source_registry import DataCategory


def test_datagov_reports_missing_key_blocker(tmp_path: Path, monkeypatch):
    monkeypatch.delenv("DATA_GOV_API_KEY", raising=False)
    client = DataGovClient(api_key="")
    res = client.fetch_all_and_save_raw(tmp_path, batch_id="test_batch")
    assert res["status"] == "blocked_missing_api_key"
    assert res["records_fetched"] == 0


def test_datagov_loads_key_without_hardcoding(monkeypatch):
    monkeypatch.setenv("DATA_GOV_API_KEY", "dummy-test-key-not-real")
    client = DataGovClient()
    assert client.has_credentials() is True


def test_agmarknet_csv_loader_preserves_official_tag(tmp_path: Path):
    csv_file = tmp_path / "ap_chilli.csv"
    csv_file.write_text(
        "State,District,Market,Commodity,Arrival_Date,Modal_Price\n"
        "Andhra Pradesh,Guntur,Guntur,Dry Chillies,2024-01-15,15200\n",
        encoding="utf-8",
    )
    res = load_agmarknet_csvs(tmp_path, batch_id="b1")
    assert res["status"] == "ok"
    assert res["records_loaded"] == 1
    assert res["records"][0]["_classification"] == DataCategory.OFFICIAL_CSV.value

    mandis = discover_ap_mandis(res["records"])
    assert len(mandis) == 1
    assert mandis[0]["district"] == "Guntur"
    assert mandis[0]["market"] == "Guntur"
    assert mandis[0]["commodities"] == ["dry chillies"]
