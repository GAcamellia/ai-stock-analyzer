import sys
from pathlib import Path


ROOT_DIR = Path(__file__).resolve().parent.parent
if str(ROOT_DIR) not in sys.path:
    sys.path.insert(0, str(ROOT_DIR))

from python.stock_analyzer import compare_symbols_json


def main():
    if len(sys.argv) < 3:
        raise SystemExit("Usage: python scripts/compare_stocks.py <left_symbol> <right_symbol>")

    left_symbol = sys.argv[1]
    right_symbol = sys.argv[2]
    print(compare_symbols_json(left_symbol, right_symbol))


if __name__ == "__main__":
    main()
