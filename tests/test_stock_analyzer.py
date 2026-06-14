import unittest
import pandas as pd

from python.stock_analyzer import (
    CURATED_PEER_MAP,
    build_backtest_profile,
    build_portfolio_recommendation,
    build_etf_profile,
    build_comparison_sections,
    build_valuation_profile,
    build_comparison_summary,
    comparison_winner,
    compute_performance_windows,
    infer_region,
    normalize_symbol,
)


class StockAnalyzerTests(unittest.TestCase):
    def test_normalize_symbol_for_a_share(self):
        self.assertEqual(normalize_symbol("600519"), "600519.SS")
        self.assertEqual(normalize_symbol("000001"), "000001.SZ")

    def test_infer_region(self):
        self.assertEqual(infer_region("AAPL"), "us")
        self.assertEqual(infer_region("0700.HK"), "hk")
        self.assertEqual(infer_region("600519.SS"), "cn")

    def test_curated_peers_for_apple(self):
        self.assertEqual(CURATED_PEER_MAP["AAPL"], ["MSFT", "GOOGL", "META", "AMZN"])

    def test_build_valuation_profile_uses_forward_pe(self):
        info = {"trailingPE": 30, "forwardPE": 25, "pegRatio": 1.8, "priceToBook": 8}
        peers = [
            {"peRatio": 20, "forwardPe": 18, "pegRatio": 1.4, "priceToBook": 5},
            {"peRatio": 22, "forwardPe": 19, "pegRatio": 1.5, "priceToBook": 6},
        ]

        profile = build_valuation_profile(info, peers)
        labels = [metric["label"] for metric in profile["metrics"]]

        self.assertIn("Forward PE", labels)
        self.assertEqual(profile["rating"], "Rich")

    def test_compute_performance_windows(self):
        close_values = list(range(100, 401))
        history = pd.DataFrame({"Close": close_values})

        performance = compute_performance_windows(history)
        lookup = {item["label"]: item["return"] for item in performance}

        self.assertIn("1M", lookup)
        self.assertIn("1Y", lookup)
        self.assertGreater(lookup["1M"], 0)
        self.assertGreater(lookup["1Y"], 0)

    def test_build_etf_profile_parses_fund_data(self):
        class FakeFundsData:
            description = "Tracks a broad US large-cap index."
            fund_overview = {
                "categoryName": "Large Blend",
                "family": "State Street",
                "legalType": "Exchange Traded Fund",
            }
            fund_operations = pd.DataFrame(
                {
                    "SPY": [0.0009, 0.02, 1000000000],
                    "Category Average": [0.0011, 0.03, 900000000],
                },
                index=[
                    "Annual Report Expense Ratio",
                    "Annual Holdings Turnover",
                    "Total Net Assets",
                ],
            )
            top_holdings = pd.DataFrame(
                {
                    "Name": ["Apple Inc.", "Microsoft Corp."],
                    "Holding Percent": [0.071, 0.065],
                },
                index=["AAPL", "MSFT"],
            )
            sector_weightings = {"technology": 0.31, "financial_services": 0.12}
            asset_classes = {"stockPosition": 0.99, "cashPosition": 0.01}

        class FakeTicker:
            funds_data = FakeFundsData()

        profile = build_etf_profile(FakeTicker(), {}, "SPY")

        self.assertEqual(profile["category"], "Large Blend")
        self.assertEqual(profile["topHoldings"][0]["symbol"], "AAPL")
        self.assertEqual(profile["sectorWeightings"][0]["label"], "Technology")
        self.assertAlmostEqual(profile["expenseRatio"], 0.0009)

    def test_build_backtest_profile_contains_three_strategies(self):
        close_values = [100 + index for index in range(260)]
        history = pd.DataFrame(
            {
                "Close": close_values,
                "High": [value + 1 for value in close_values],
                "Low": [value - 1 for value in close_values],
            },
            index=pd.date_range("2025-01-01", periods=260, freq="B"),
        )

        profile = build_backtest_profile(history)

        self.assertEqual(len(profile["strategies"]), 3)
        self.assertEqual(profile["strategies"][0]["key"], "buyHold")
        self.assertIn("tradeCount", profile["strategies"][0])
        self.assertIn("exposureRatio", profile["strategies"][0])
        self.assertIn("strategy", profile["summary"].lower())

    def test_build_portfolio_recommendation_for_stock(self):
        overview = {
            "symbol": "AAPL",
            "assetType": "stock",
            "annualReturn": 0.18,
            "marketCap": 3000000000000,
        }
        risk = {"score": 28, "rating": "Moderate"}
        valuation = {"rating": "Fair"}
        peers = [{"symbol": "MSFT"}, {"symbol": "GOOGL"}]
        backtest = {
            "strategies": [
                {"label": "Buy & Hold", "totalReturn": 0.14, "maxDrawdown": -0.12, "sharpeRatio": 0.9},
                {"label": "Momentum", "totalReturn": 0.19, "maxDrawdown": -0.10, "sharpeRatio": 1.1},
            ]
        }

        recommendation = build_portfolio_recommendation({}, overview, risk, valuation, peers, backtest, None)

        self.assertIn("rating", recommendation)
        self.assertIn("targetWeightRange", recommendation)
        self.assertIn("pairingIdeas", recommendation)
        self.assertGreaterEqual(recommendation["targetWeightRange"]["max"], recommendation["targetWeightRange"]["min"])

    def test_build_portfolio_recommendation_for_etf(self):
        overview = {
            "symbol": "SPY",
            "assetType": "etf",
            "annualReturn": 0.12,
            "marketCap": None,
        }
        risk = {"score": 24, "rating": "Low"}
        valuation = {"rating": "Not Applicable"}
        backtest = {
            "strategies": [
                {"label": "Buy & Hold", "totalReturn": 0.10, "maxDrawdown": -0.08, "sharpeRatio": 0.8},
            ]
        }
        etf_profile = {
            "category": "Large Blend",
            "expenseRatio": 0.0009,
            "topHoldings": [
                {"symbol": "AAPL", "weight": 0.07},
                {"symbol": "MSFT", "weight": 0.06},
                {"symbol": "NVDA", "weight": 0.05},
                {"symbol": "AMZN", "weight": 0.04},
                {"symbol": "META", "weight": 0.03},
            ],
        }

        recommendation = build_portfolio_recommendation({}, overview, risk, valuation, [], backtest, etf_profile)

        self.assertIn(recommendation["rating"], ["Core Candidate", "Satellite Candidate", "Tactical Sleeve"])
        self.assertEqual(len(recommendation["pairingIdeas"]), 3)

    def test_comparison_winner_respects_direction(self):
        self.assertEqual(comparison_winner(0.2, 0.1), "left")
        self.assertEqual(comparison_winner(10, 12, lower_is_better=True), "left")
        self.assertEqual(comparison_winner(10, 10.1, tolerance=0.02), "tie")

    def test_build_comparison_sections_and_summary(self):
        left = {
            "overview": {
                "symbol": "AAPL",
                "annualReturn": 0.22,
                "forwardPe": 24,
                "pegRatio": 1.7,
            },
            "risk": {"score": 34},
            "valuation": {"rating": "Fair"},
        }
        right = {
            "overview": {
                "symbol": "MSFT",
                "annualReturn": 0.14,
                "forwardPe": 28,
                "pegRatio": 2.1,
            },
            "risk": {"score": 28},
            "valuation": {"rating": "Rich"},
        }

        sections = build_comparison_sections(left, right)
        summary = build_comparison_summary(left, right, sections)

        self.assertEqual(len(sections), 4)
        self.assertIn("AAPL", summary)


if __name__ == "__main__":
    unittest.main()
