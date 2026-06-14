import sys
from pathlib import Path


ROOT_DIR = Path(__file__).resolve().parent.parent
if str(ROOT_DIR) not in sys.path:
    sys.path.insert(0, str(ROOT_DIR))

from python.stock_analyzer import analyze_symbol_json


if __name__ == "__main__":
    if len(sys.argv) < 2:
        raise ValueError("Stock symbol is required.")

    print(analyze_symbol_json(sys.argv[1]))
