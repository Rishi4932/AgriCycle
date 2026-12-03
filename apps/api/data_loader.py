import json
from pathlib import Path
from typing import Any


DATA_DIR = Path(__file__).resolve().parents[2] / "packages" / "data" / "generated"


def load_json(name: str) -> Any:
    path = DATA_DIR / name
    with path.open(encoding="utf-8") as data_file:
        return json.load(data_file)


CROPS = load_json("crops.json")
RESIDUES = load_json("residues.json")
PATHWAYS = load_json("pathways.json")
PROCESSORS = load_json("processors.json")
DATASET = load_json("dataset.json")