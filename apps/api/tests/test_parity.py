import json
import subprocess
from pathlib import Path

from apps.api.data_loader import DATA_DIR
from apps.api.engine import recommend


ROOT = Path(__file__).resolve().parents[3]


def test_typescript_and_python_rankings_match_ten_fixtures() -> None:
    fixtures = json.loads((DATA_DIR / "parity-fixtures.json").read_text(encoding="utf-8"))
    command = "npm exec -- tsx packages/engine/scripts/parity.ts"
    completed = subprocess.run(command, cwd=ROOT, capture_output=True, check=True, text=True, shell=True)
    typescript_rankings = json.loads(completed.stdout.strip().splitlines()[-1])
    python_rankings = [
        [pathway["pathwayId"] for pathway in recommend(fixture)["ranked"]]
        for fixture in fixtures
    ]
    assert len(typescript_rankings) == 10
    assert python_rankings == typescript_rankings