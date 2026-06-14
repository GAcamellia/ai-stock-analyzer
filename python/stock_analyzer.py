import json
import math
import os
import re
from pathlib import Path
import pandas as pd

ROOT_DIR = Path(__file__).resolve().parent.parent
CACHE_HOME = ROOT_DIR / "work" / "yfinance-home"
A_SHARE_PATTERN = re.compile(r"^\d{6}$")
VALID_SYMBOL_PATTERN = re.compile(r"^[A-Z0-9.-]{1,15}$")
CURATED_PEER_MAP = {
    "AAPL": ["MSFT", "GOOGL", "META", "AMZN"],
    "MSFT": ["AAPL", "GOOGL", "AMZN", "META"],
    "NVDA": ["AMD", "AVGO", "TSM", "QCOM"],
    "META": ["GOOGL", "SNAP", "PINS", "BIDU"],
    "GOOGL": ["META", "MSFT", "AMZN", "BIDU"],
    "AMZN": ["WMT", "COST", "BABA", "JD"],
    "TSLA": ["BYDDY", "RIVN", "GM", "F"],
    "600519.SS": ["000858.SZ", "600809.SS", "603288.SS", "600887.SS"],
    "000858.SZ": ["600519.SS", "600809.SS", "603288.SS", "000568.SZ"],
}


def ensure_cache_environment():
    CACHE_HOME.mkdir(parents=True, exist_ok=True)
    cache_path = str(CACHE_HOME)
    os.environ["HOME"] = cache_path
    os.environ["USERPROFILE"] = cache_path
    os.environ["LOCALAPPDATA"] = cache_path
    os.environ["APPDATA"] = cache_path
    os.environ["XDG_CACHE_HOME"] = cache_path


ensure_cache_environment()

import yfinance as yf


def clamp(value: float, minimum: float, maximum: float) -> float:
    return max(minimum, min(maximum, value))


def safe_float(value):
    if value is None:
        return None

    try:
        number = float(value)
    except (TypeError, ValueError):
        return None

    if not math.isfinite(number):
        return None

    return number


def normalize_symbol(symbol: str) -> str:
    cleaned = symbol.strip().upper()

    if A_SHARE_PATTERN.fullmatch(cleaned):
        if cleaned.startswith(("5", "6", "9")):
            return f"{cleaned}.SS"
        return f"{cleaned}.SZ"

    return cleaned


def infer_region(symbol: str) -> str:
    if symbol.endswith((".SS", ".SZ")):
        return "cn"
    if symbol.endswith(".HK"):
        return "hk"
    return "us"


def compute_history_metrics(history):
    history = history.dropna(subset=["Close"]).copy()
    history["Date"] = history.index.strftime("%Y-%m-%d")
    history["DailyReturn"] = history["Close"].pct_change()
    history["RunningMax"] = history["Close"].cummax()
    history["Drawdown"] = (history["Close"] - history["RunningMax"]) / history["RunningMax"]

    first_close = float(history["Close"].iloc[0])
    last_close = float(history["Close"].iloc[-1])
    annual_return = (last_close - first_close) / first_close
    volatility = float(history["DailyReturn"].dropna().std() * math.sqrt(252))
    max_drawdown = float(history["Drawdown"].min())

    return {
        "history": history,
        "currentPrice": last_close,
        "annualReturn": annual_return,
        "volatility": volatility,
        "maxDrawdown": max_drawdown,
        "fiftyTwoWeekHigh": float(history["High"].max()),
        "fiftyTwoWeekLow": float(history["Low"].min()),
    }


def build_risk_profile(info, annual_return: float, volatility: float, max_drawdown: float):
    beta = safe_float(info.get("beta"))
    debt_to_equity = safe_float(info.get("debtToEquity"))

    volatility_score = clamp((volatility - 0.16) / 0.24, 0, 1) * 30
    drawdown_score = clamp((abs(max_drawdown) - 0.10) / 0.35, 0, 1) * 30
    beta_score = clamp(((beta or 1.0) - 0.9) / 0.9, 0, 1) * 20 if beta is not None else 8
    leverage_score = clamp(((debt_to_equity or 60) - 40) / 180, 0, 1) * 10
    momentum_score = 10 if annual_return < 0 else 4 if annual_return < 0.08 else 0

    score = round(clamp(volatility_score + drawdown_score + beta_score + leverage_score + momentum_score, 0, 100), 1)

    if score >= 75:
        rating = "High"
    elif score >= 50:
        rating = "Elevated"
    elif score >= 25:
        rating = "Moderate"
    else:
        rating = "Low"

    def impact_label(value: float) -> str:
        if value >= 0.7:
            return "High"
        if value >= 0.35:
            return "Moderate"
        return "Low"

    factors = [
        {
            "label": "Volatility",
            "value": f"{volatility * 100:.2f}%",
            "impact": impact_label(clamp((volatility - 0.16) / 0.24, 0, 1)),
            "note": "Annualized daily-return volatility."
        },
        {
            "label": "Max Drawdown",
            "value": f"{max_drawdown * 100:.2f}%",
            "impact": impact_label(clamp((abs(max_drawdown) - 0.10) / 0.35, 0, 1)),
            "note": "Worst peak-to-trough decline over the last year."
        },
        {
            "label": "Beta",
            "value": f"{beta:.2f}" if beta is not None else "N/A",
            "impact": impact_label(clamp(((beta or 1.0) - 0.9) / 0.9, 0, 1)) if beta is not None else "Moderate",
            "note": "Sensitivity versus the broader market."
        },
        {
            "label": "Debt / Equity",
            "value": f"{debt_to_equity:.2f}" if debt_to_equity is not None else "N/A",
            "impact": impact_label(clamp(((debt_to_equity or 60) - 40) / 180, 0, 1)),
            "note": "Capital structure pressure from leverage."
        }
    ]

    summary = (
        f"Risk rating is {rating.lower()} with a score of {score}/100. "
        f"The biggest drivers are volatility at {volatility * 100:.2f}% and drawdown at {max_drawdown * 100:.2f}%."
    )

    return {
        "score": score,
        "rating": rating,
        "summary": summary,
        "factors": factors
    }


def run_equity_screen(field: str, value: str, region: str):
    query = yf.EquityQuery(
        "and",
        [
            yf.EquityQuery("eq", [field, value]),
            yf.EquityQuery("eq", ["region", region]),
        ],
    )
    response = yf.screen(query, size=12, sortField="intradaymarketcap", sortAsc=False)
    return response.get("quotes", [])


def fetch_peer_candidates(sector: str, industry: str, symbol: str):
    region = infer_region(symbol)
    candidate_groups = []

    curated_symbols = CURATED_PEER_MAP.get(symbol, [])
    if curated_symbols:
        candidate_groups.append([{"symbol": peer_symbol} for peer_symbol in curated_symbols])

    if industry and industry != "Unknown" and region == "us":
        try:
            candidate_groups.append(run_equity_screen("industry", industry, region))
        except Exception:
            candidate_groups.append([])

    try:
        candidate_groups.append(run_equity_screen("sector", sector, region))
    except Exception:
        candidate_groups.append([])

    merged = []
    seen_symbols = set()
    seen_names = set()

    for group in candidate_groups:
        for quote in group:
            peer_symbol = quote.get("symbol")
            peer_name = (quote.get("longName") or quote.get("shortName") or "").strip().lower()
            if not peer_symbol or peer_symbol == symbol or peer_symbol in seen_symbols:
                continue
            if peer_name and peer_name in seen_names:
                continue

            seen_symbols.add(peer_symbol)
            if peer_name:
                seen_names.add(peer_name)
            merged.append(quote)

    return merged[:8]


def build_peer_snapshot(peer_symbol: str):
    ticker = yf.Ticker(peer_symbol)
    history = ticker.history(period="1y", auto_adjust=False)

    if history.empty or len(history.index) < 30:
        return None

    metrics = compute_history_metrics(history)
    if not math.isfinite(metrics["volatility"]) or not math.isfinite(metrics["annualReturn"]):
        return None

    info = ticker.info

    return {
        "symbol": peer_symbol,
        "companyName": info.get("longName") or info.get("shortName") or peer_symbol,
        "marketCap": safe_float(info.get("marketCap")),
        "peRatio": safe_float(info.get("trailingPE")),
        "forwardPe": safe_float(info.get("forwardPE")),
        "currentPrice": metrics["currentPrice"],
        "annualReturn": metrics["annualReturn"],
        "volatility": metrics["volatility"],
        "maxDrawdown": metrics["maxDrawdown"],
    }


def build_peer_comparison(symbol: str, sector: str, industry: str):
    peers = []

    try:
        candidates = fetch_peer_candidates(sector, industry, symbol)
    except Exception:
        candidates = []

    for candidate in candidates:
        peer_symbol = candidate.get("symbol")
        if not peer_symbol:
            continue

        try:
            snapshot = build_peer_snapshot(peer_symbol)
        except Exception:
            snapshot = None

        if snapshot is not None:
            peers.append(snapshot)

        if len(peers) >= 4:
            break

    return peers


def attach_peer_valuation_fields(peers):
    for peer in peers:
        peer_symbol = peer["symbol"]
        try:
            peer_info = yf.Ticker(peer_symbol).info
        except Exception:
            peer_info = {}

        peer["priceToBook"] = safe_float(peer_info.get("priceToBook"))
        peer["priceToSalesTrailing12Months"] = safe_float(peer_info.get("priceToSalesTrailing12Months"))
        peer["pegRatio"] = safe_float(peer_info.get("pegRatio"))


def build_valuation_profile(info, peers):
    metric_map = [
        ("trailingPE", "PE Ratio"),
        ("forwardPE", "Forward PE"),
        ("pegRatio", "PEG Ratio"),
    ]

    metrics = []
    premiums = []

    for info_key, label in metric_map:
        company_value = safe_float(info.get(info_key))
        peer_values = [
            peer.get("peRatio")
            if info_key == "trailingPE"
            else peer.get("forwardPe")
            if info_key == "forwardPE"
            else safe_float(peer.get(info_key))
            for peer in peers
        ]
        peer_values = [value for value in peer_values if value is not None]
        peer_average = sum(peer_values) / len(peer_values) if peer_values else None

        premium_pct = None
        if company_value is not None and peer_average not in (None, 0):
            premium_pct = (company_value - peer_average) / peer_average
            premiums.append(premium_pct)

        metrics.append(
            {
                "label": label,
                "companyValue": company_value,
                "peerAverage": peer_average,
                "premiumPct": premium_pct,
            }
        )

    average_premium = sum(premiums) / len(premiums) if premiums else None

    if average_premium is not None:
        if average_premium > 0.2:
            rating = "Rich"
        elif average_premium < -0.2:
            rating = "Discounted"
        else:
            rating = "Fair"
    else:
        trailing_pe = safe_float(info.get("trailingPE"))
        forward_pe = safe_float(info.get("forwardPE"))
        if (trailing_pe is not None and trailing_pe > 30) or (forward_pe is not None and forward_pe > 26):
            rating = "Rich"
        elif (trailing_pe is not None and trailing_pe < 15) and (forward_pe is None or forward_pe < 16):
            rating = "Discounted"
        else:
            rating = "Fair"

    if average_premium is None:
        summary = "Peer valuation coverage is limited, so the stance is based on the stock's own reported multiples."
    else:
        summary = (
            f"Relative valuation looks {rating.lower()} with an average premium of "
            f"{average_premium * 100:.2f}% versus the available peer set."
        )

    return {
        "rating": rating,
        "summary": summary,
        "metrics": metrics,
    }


def is_etf_asset(info) -> bool:
    quote_type = str(info.get("quoteType") or "").upper()
    return quote_type == "ETF"


def compute_performance_windows(history):
    close = history["Close"].dropna()
    windows = [
        ("1M", 21),
        ("3M", 63),
        ("6M", 126),
        ("1Y", 252),
    ]
    periods = []

    for label, trading_days in windows:
        if label == "1Y" and len(close) > 1 and len(close) <= trading_days:
            start_value = float(close.iloc[0])
            end_value = float(close.iloc[-1])
            period_return = (end_value - start_value) / start_value
            periods.append({"label": label, "return": period_return})
            continue

        if len(close) <= trading_days:
            periods.append({"label": label, "return": None})
            continue

        start_value = float(close.iloc[-trading_days - 1])
        end_value = float(close.iloc[-1])
        period_return = (end_value - start_value) / start_value
        periods.append({"label": label, "return": period_return})

    return periods


def dataframe_value(frame, index_label, column_label):
    if frame is None or getattr(frame, "empty", True):
        return None

    try:
        value = frame.loc[index_label, column_label]
    except Exception:
        return None

    return safe_float(value)


def normalize_weighting_name(name: str) -> str:
    normalized = re.sub(r"([a-z])([A-Z])", r"\1 \2", name)
    normalized = normalized.replace("_", " ").replace("-", " ").title()
    normalized = normalized.replace("Realestate", "Real Estate")
    normalized = re.sub(r"\s+", " ", normalized)
    return normalized.strip()


def dataframe_to_holdings(frame):
    if frame is None or getattr(frame, "empty", True):
        return []

    holdings = []
    for symbol, row in frame.reset_index().iterrows():
        holding_symbol = row.get("Symbol") or row.get("index")
        holdings.append(
            {
                "symbol": holding_symbol,
                "name": row.get("Name") or holding_symbol,
                "weight": safe_float(row.get("Holding Percent")),
            }
        )

    return [item for item in holdings if item["weight"] is not None][:10]


def dict_to_weightings(data):
    if not isinstance(data, dict):
        return []

    items = []
    for key, value in data.items():
        number = safe_float(value)
        if number is None:
            continue
        items.append({"label": normalize_weighting_name(str(key)), "weight": number})

    return sorted(items, key=lambda item: item["weight"], reverse=True)


def build_etf_profile(ticker, info, symbol: str):
    try:
        funds_data = ticker.funds_data
        description = funds_data.description or info.get("longBusinessSummary") or ""
        overview = funds_data.fund_overview or {}
        operations = funds_data.fund_operations
        top_holdings = dataframe_to_holdings(funds_data.top_holdings)
        sector_weightings = dict_to_weightings(funds_data.sector_weightings)
        asset_classes = dict_to_weightings(funds_data.asset_classes)
    except Exception:
        description = info.get("longBusinessSummary") or ""
        overview = {}
        operations = pd.DataFrame()
        top_holdings = []
        sector_weightings = []
        asset_classes = []

    return {
        "description": description,
        "category": overview.get("categoryName"),
        "family": overview.get("family"),
        "legalType": overview.get("legalType"),
        "expenseRatio": dataframe_value(operations, "Annual Report Expense Ratio", symbol),
        "turnover": dataframe_value(operations, "Annual Holdings Turnover", symbol),
        "totalNetAssets": dataframe_value(operations, "Total Net Assets", symbol),
        "topHoldings": top_holdings,
        "sectorWeightings": sector_weightings[:10],
        "assetClasses": asset_classes,
    }


def compute_sharpe_ratio(daily_returns):
    series = daily_returns.dropna()
    if series.empty:
        return None

    volatility = series.std()
    if volatility == 0 or not math.isfinite(float(volatility)):
        return None

    sharpe = float(series.mean() / volatility * math.sqrt(252))
    return sharpe if math.isfinite(sharpe) else None


def build_backtest_strategy(label: str, key: str, dates, returns, signal):
    returns = returns.fillna(0.0)
    signal = signal.fillna(0.0)
    equity_curve = (1 + returns).cumprod()
    running_max = equity_curve.cummax()
    drawdown = (equity_curve - running_max) / running_max
    signal_changes = signal.diff().fillna(signal.iloc[0]).abs()
    trade_count = int((signal_changes > 0).sum())
    exposure_ratio = float(signal.mean())

    return {
        "key": key,
        "label": label,
        "totalReturn": float(equity_curve.iloc[-1] - 1),
        "maxDrawdown": float(drawdown.min()),
        "sharpeRatio": compute_sharpe_ratio(returns),
        "tradeCount": trade_count,
        "exposureRatio": exposure_ratio,
        "history": [
            {"date": dates[index].strftime("%Y-%m-%d"), "equity": float(value)}
            for index, value in enumerate(equity_curve)
        ],
    }


def build_backtest_profile(history):
    close = history["Close"].dropna()
    dates = close.index
    daily_returns = close.pct_change().fillna(0.0)
    buy_hold_signal = pd.Series(1.0, index=close.index)

    ma20 = close.rolling(20).mean()
    ma60 = close.rolling(60).mean()
    ma_signal = (ma20 > ma60).astype(float)
    ma_returns = ma_signal.shift(1).fillna(0.0) * daily_returns

    momentum_signal = (close > close.shift(60)).astype(float)
    momentum_returns = momentum_signal.shift(1).fillna(0.0) * daily_returns

    strategies = [
      build_backtest_strategy("Buy & Hold", "buyHold", dates, daily_returns, buy_hold_signal),
      build_backtest_strategy("MA20 / MA60", "maCrossover", dates, ma_returns, ma_signal.shift(1).fillna(0.0)),
      build_backtest_strategy("Momentum", "momentum", dates, momentum_returns, momentum_signal.shift(1).fillna(0.0)),
    ]

    ranked = sorted(
        strategies,
        key=lambda item: (
            item["sharpeRatio"] if item["sharpeRatio"] is not None else float("-inf"),
            item["totalReturn"],
        ),
        reverse=True,
    )
    leader = ranked[0]
    summary = (
        f"{leader['label']} is the strongest one-year strategy in this snapshot, "
        f"with a {leader['totalReturn'] * 100:.2f}% return, {leader['maxDrawdown'] * 100:.2f}% max drawdown, "
        f"and a Sharpe ratio of {leader['sharpeRatio']:.2f}."
        if leader["sharpeRatio"] is not None
        else f"{leader['label']} leads this one-year backtest set by return and drawdown profile."
    )

    return {
        "summary": summary,
        "strategies": strategies,
    }


def strategy_leader(backtest_profile):
    strategies = backtest_profile.get("strategies", [])
    ranked = sorted(
        strategies,
        key=lambda item: (
            item["sharpeRatio"] if item["sharpeRatio"] is not None else float("-inf"),
            item["totalReturn"],
        ),
        reverse=True,
    )
    return ranked[0] if ranked else None


def build_portfolio_recommendation(info, overview, risk_profile, valuation_profile, peers, backtest_profile, etf_profile):
    asset_type = overview["assetType"]
    annual_return = overview["annualReturn"]
    market_cap = overview.get("marketCap")
    risk_score = risk_profile["score"]
    valuation_rating = valuation_profile["rating"]
    leader = strategy_leader(backtest_profile)

    if risk_score >= 75:
        suitable_for = ["Aggressive"]
    elif risk_score >= 50:
        suitable_for = ["Balanced", "Aggressive"]
    elif risk_score >= 25:
        suitable_for = ["Conservative", "Balanced", "Aggressive"]
    else:
        suitable_for = ["Conservative", "Balanced"]

    if asset_type == "etf":
        category = (etf_profile or {}).get("category") or ""
        expense_ratio = safe_float((etf_profile or {}).get("expenseRatio"))
        top_holdings = (etf_profile or {}).get("topHoldings", [])
        top_weight = top_holdings[0]["weight"] if top_holdings else None

        diversified = len(top_holdings) >= 5 and (top_weight is None or top_weight < 0.12)
        low_cost = expense_ratio is not None and expense_ratio <= 0.0025

        if diversified and risk_score < 45 and low_cost:
            rating = "Core Candidate"
            role = "A base-layer holding for broad portfolio exposure."
            weight_range = {"min": 20, "max": 40}
        elif risk_score < 65:
            rating = "Satellite Candidate"
            role = "A tactical sleeve that can complement a broader core allocation."
            weight_range = {"min": 8, "max": 18}
        else:
            rating = "Tactical Sleeve"
            role = "Best used in smaller size because concentration or volatility can dominate portfolio behavior."
            weight_range = {"min": 4, "max": 10}

        strengths = [
            f"One-year return is {annual_return * 100:.2f}% with a {risk_profile['rating'].lower()} risk profile.",
            f"Fund category is {category or 'not fully classified in this snapshot'}, which helps define its role in allocation.",
            "ETF structure makes it easier to use as a portfolio building block than a single-name stock.",
        ]
        if leader is not None:
            strengths.append(
                f"{leader['label']} led the recent strategy snapshot, suggesting the fund responds reasonably to systematic position rules."
            )

        watchouts = [
            "ETF research still depends on upstream holdings coverage, which can be incomplete on some snapshots.",
            "Position size should still reflect overlap with your existing broad-market exposure.",
        ]
        if top_weight is not None and top_weight >= 0.12:
            watchouts.append(f"Top holding concentration is meaningful at {top_weight * 100:.2f}%, so diversification may be lower than it first appears.")
        if expense_ratio is not None and expense_ratio > 0.004:
            watchouts.append(f"Expense ratio is {expense_ratio * 100:.2f}%, which is high enough to matter for long-horizon compounding.")

        pairing_ideas = [
            {
                "label": "Broad Equity Core",
                "rationale": "Pair with a wide-market index fund if this ETF is thematic or sector-heavy.",
            },
            {
                "label": "Stability Sleeve",
                "rationale": "Add short-duration bonds or cash-like exposure to offset drawdown pressure during risk-off periods.",
            },
            {
                "label": "Regional Diversifier",
                "rationale": "Balance domestic concentration with international or cross-asset exposure when appropriate.",
            },
        ]
    else:
        mega_cap = market_cap is not None and market_cap >= 200_000_000_000
        if risk_score < 30 and mega_cap and valuation_rating in ("Fair", "Discounted"):
            rating = "Focused Core Candidate"
            role = "Can earn a larger place inside an equity sleeve, but still should not replace broad diversification."
            weight_range = {"min": 5, "max": 9}
        elif risk_score < 55 and valuation_rating != "Rich":
            rating = "Satellite Candidate"
            role = "Fits best as an alpha-seeking position around a diversified core."
            weight_range = {"min": 3, "max": 6}
        elif risk_score < 75:
            rating = "High-Beta Satellite"
            role = "Use as a smaller tactical sleeve where upside matters more than smooth compounding."
            weight_range = {"min": 2, "max": 4}
        else:
            rating = "Watchlist / Small Tactical"
            role = "Better sized cautiously until risk, valuation, or trend conditions improve."
            weight_range = {"min": 1, "max": 3}

        strengths = [
            f"Risk is rated {risk_profile['rating'].lower()} at {risk_score}/100, which helps frame position sizing discipline.",
            f"Valuation is currently assessed as {valuation_rating.lower()} relative to the available peer set.",
            f"Peer comparison coverage includes {len(peers)} comparable names in this snapshot." if peers else "The name still has enough operating data to support a role-based portfolio view.",
        ]
        if annual_return > 0:
            strengths.append(f"One-year return is positive at {annual_return * 100:.2f}%, which supports continued monitoring or accumulation depending on entry discipline.")
        if leader is not None:
            strengths.append(
                f"{leader['label']} is the strongest current strategy regime, which can inform pacing and re-entry decisions."
            )

        watchouts = [
            "Single-name equities carry idiosyncratic risk that broad funds do not diversify away for you.",
            "Position size should shrink as volatility, drawdown risk, or valuation stretch increases.",
        ]
        if valuation_rating == "Rich":
            watchouts.append("Relative multiples are rich, so strong business quality may already be priced in.")
        if risk_score >= 50:
            watchouts.append("The current risk score suggests deeper drawdowns are plausible during market stress.")
        if annual_return < 0:
            watchouts.append("Recent trend weakness argues for staggered entries instead of a full-size allocation.")

        pairing_ideas = [
            {
                "label": "Broad Market ETF",
                "rationale": "Use a diversified index fund as the portfolio core, then layer this stock around it for selective upside.",
            },
            {
                "label": "Defensive Income",
                "rationale": "Offset single-name volatility with dividend, minimum-volatility, or quality income exposure.",
            },
            {
                "label": "Liquidity Buffer",
                "rationale": "Keep cash or short-duration bonds available so conviction additions do not force poor timing.",
            },
        ]

    rebalance_triggers = [
        "Trim if the position grows materially above the top of its target range after a fast rally.",
        "Re-underwrite if risk rating steps up by a full band or valuation moves from fair to rich.",
        "Review the thesis if peer leadership, drawdown behavior, or strategy leadership deteriorates for multiple months.",
    ]

    summary = (
        f"{overview['symbol']} is currently best framed as a {rating.lower()} with a suggested weight range of "
        f"{weight_range['min']}% to {weight_range['max']}% for investors whose mandate matches this risk profile."
    )

    return {
        "rating": rating,
        "role": role,
        "suitableFor": suitable_for,
        "targetWeightRange": weight_range,
        "summary": summary,
        "strengths": strengths[:4],
        "watchouts": watchouts[:4],
        "pairingIdeas": pairing_ideas,
        "rebalanceTriggers": rebalance_triggers,
    }


def build_report(company_name: str, annual_return: float, volatility: float, max_drawdown: float, risk_profile, valuation_profile, peers, asset_type: str, etf_profile):
    report = []

    if annual_return > 0.2:
        report.append("Past one-year performance has been strong.")
    elif annual_return < 0:
        report.append("Past one-year performance has been weak.")
    else:
        report.append("Past one-year performance has been stable.")

    report.append(f"Risk rating is {risk_profile['rating'].lower()} at {risk_profile['score']}/100.")

    if asset_type == "etf":
        top_holdings = etf_profile.get("topHoldings", []) if etf_profile else []
        sector_weightings = etf_profile.get("sectorWeightings", []) if etf_profile else []

        if top_holdings:
            lead_holding = top_holdings[0]
            report.append(
                f"Top holding concentration is led by {lead_holding['symbol']} at {lead_holding['weight'] * 100:.2f}%."
            )
        else:
            report.append("Holdings transparency is limited for this ETF snapshot.")

        if sector_weightings:
            lead_sector = sector_weightings[0]
            report.append(
                f"Sector exposure is tilted toward {lead_sector['label']} at {lead_sector['weight'] * 100:.2f}%."
            )
        else:
            report.append("Sector exposure data is unavailable for this fund.")

        summary = (
            f"{company_name} posted a {annual_return * 100:.2f}% one-year return with "
            f"{volatility * 100:.2f}% annualized volatility and a maximum drawdown of "
            f"{max_drawdown * 100:.2f}%. This ETF is being evaluated through holdings, sector mix, and "
            f"risk profile rather than single-company valuation."
        )

        return report, summary

    if valuation_profile["rating"] == "Rich":
        report.append("Valuation appears rich relative to available peers and reported multiples.")
    elif valuation_profile["rating"] == "Discounted":
        report.append("Valuation appears discounted relative to the current peer set.")
    else:
        report.append("Valuation looks broadly fair against the current peer set.")

    if peers:
        report.append(f"Peer comparison is based on {len(peers)} comparable companies from Yahoo Finance market screening.")
    else:
        report.append("Peer comparison coverage is limited for this symbol, so sector context may be incomplete.")

    summary = (
        f"{company_name} posted a {annual_return * 100:.2f}% one-year return with "
        f"{volatility * 100:.2f}% annualized volatility and a maximum drawdown of "
        f"{max_drawdown * 100:.2f}%. Risk is rated {risk_profile['rating'].lower()} and valuation is assessed as "
        f"{valuation_profile['rating'].lower()}, making this closer to a research snapshot than a simple quote screen."
    )

    return report, summary


def analyze_symbol(raw_symbol: str):
    ensure_cache_environment()
    normalized_symbol = normalize_symbol(raw_symbol)

    if not VALID_SYMBOL_PATTERN.fullmatch(normalized_symbol):
        raise ValueError("Invalid symbol format.")

    ticker = yf.Ticker(normalized_symbol)
    history = ticker.history(period="1y", auto_adjust=False)

    if history.empty:
        raise ValueError(f"No historical data found for symbol: {normalized_symbol}")

    metrics = compute_history_metrics(history)
    info = ticker.info
    company_name = info.get("longName") or info.get("shortName") or normalized_symbol
    sector = info.get("sector") or info.get("sectorDisp") or "Unknown"
    industry = info.get("industry") or info.get("industryDisp") or sector
    market_cap = safe_float(info.get("marketCap"))
    pe_ratio = safe_float(info.get("trailingPE"))

    asset_type = "etf" if is_etf_asset(info) else "stock"
    performance = compute_performance_windows(metrics["history"])
    backtest = build_backtest_profile(metrics["history"])
    etf_profile = build_etf_profile(ticker, info, normalized_symbol) if asset_type == "etf" else None

    peers = [] if asset_type == "etf" else build_peer_comparison(normalized_symbol, sector, industry)
    if peers:
        attach_peer_valuation_fields(peers)
    risk_profile = build_risk_profile(info, metrics["annualReturn"], metrics["volatility"], metrics["maxDrawdown"])
    valuation_profile = (
        {
            "rating": "Not Applicable",
            "summary": "Valuation multiples are not shown for ETFs because fund research focuses on holdings, exposure, and cost structure.",
            "metrics": [],
        }
        if asset_type == "etf"
        else build_valuation_profile(info, peers)
    )
    overview = {
        "symbol": normalized_symbol,
        "requestedSymbol": raw_symbol.strip().upper(),
        "companyName": company_name,
        "sector": sector,
        "industry": industry,
        "marketCap": market_cap,
        "peRatio": pe_ratio,
        "forwardPe": safe_float(info.get("forwardPE")),
        "currentPrice": metrics["currentPrice"],
        "annualReturn": metrics["annualReturn"],
        "volatility": metrics["volatility"],
        "maxDrawdown": metrics["maxDrawdown"],
        "fiftyTwoWeekHigh": metrics["fiftyTwoWeekHigh"],
        "fiftyTwoWeekLow": metrics["fiftyTwoWeekLow"],
        "priceToBook": safe_float(info.get("priceToBook")),
        "priceToSales": safe_float(info.get("priceToSalesTrailing12Months")),
        "pegRatio": safe_float(info.get("pegRatio")),
        "beta": safe_float(info.get("beta")),
        "debtToEquity": safe_float(info.get("debtToEquity")),
        "currency": info.get("currency") or "USD",
        "assetType": asset_type,
    }
    portfolio_recommendation = build_portfolio_recommendation(
        info,
        overview,
        risk_profile,
        valuation_profile,
        peers,
        backtest,
        etf_profile,
    )
    report, summary = build_report(
        company_name,
        metrics["annualReturn"],
        metrics["volatility"],
        metrics["maxDrawdown"],
        risk_profile,
        valuation_profile,
        peers,
        asset_type,
        etf_profile,
    )

    return {
        "overview": overview,
        "priceHistory": [
            {"date": row["Date"], "close": float(row["Close"])}
            for _, row in metrics["history"].iterrows()
        ],
        "drawdownHistory": [
            {"date": row["Date"], "drawdown": float(row["Drawdown"])}
            for _, row in metrics["history"].iterrows()
        ],
        "performance": performance,
        "backtest": backtest,
        "portfolio": portfolio_recommendation,
        "peers": peers,
        "risk": risk_profile,
        "valuation": valuation_profile,
        "etf": etf_profile,
        "report": report,
        "summary": summary,
    }


def analyze_symbol_json(raw_symbol: str) -> str:
    return json.dumps(analyze_symbol(raw_symbol))


def comparison_winner(left_value, right_value, lower_is_better: bool = False, tolerance: float = 0.03):
    if left_value is None or right_value is None:
        return "tie"

    baseline = max(abs(left_value), abs(right_value), 1e-9)
    if abs(left_value - right_value) / baseline <= tolerance:
        return "tie"

    if lower_is_better:
        return "left" if left_value < right_value else "right"

    return "left" if left_value > right_value else "right"


def build_comparison_sections(left_analysis, right_analysis):
    left = left_analysis["overview"]
    right = right_analysis["overview"]
    left_risk = left_analysis["risk"]
    right_risk = right_analysis["risk"]
    left_valuation = left_analysis["valuation"]
    right_valuation = right_analysis["valuation"]

    growth_winner = comparison_winner(left["annualReturn"], right["annualReturn"])
    return_winner = comparison_winner(left["annualReturn"], right["annualReturn"])
    risk_winner = comparison_winner(left_risk["score"], right_risk["score"], lower_is_better=True, tolerance=0.08)

    valuation_left = left.get("pegRatio") if left.get("pegRatio") is not None else left.get("forwardPe")
    valuation_right = right.get("pegRatio") if right.get("pegRatio") is not None else right.get("forwardPe")
    valuation_winner = comparison_winner(valuation_left, valuation_right, lower_is_better=True, tolerance=0.08)

    sections = [
        {
            "key": "growth",
            "label": "Growth",
            "winner": growth_winner,
            "leftMetric": left["annualReturn"],
            "rightMetric": right["annualReturn"],
            "detail": "Uses trailing one-year return as a simple operating growth proxy until deeper fundamentals are added.",
        },
        {
            "key": "valuation",
            "label": "Valuation",
            "winner": valuation_winner,
            "leftMetric": valuation_left,
            "rightMetric": valuation_right,
            "detail": f"{left['symbol']} is rated {left_valuation['rating'].lower()} and {right['symbol']} is rated {right_valuation['rating'].lower()}.",
        },
        {
            "key": "risk",
            "label": "Risk",
            "winner": risk_winner,
            "leftMetric": left_risk["score"],
            "rightMetric": right_risk["score"],
            "detail": "Compares structured risk scores built from volatility, drawdown, beta, and leverage pressure.",
        },
        {
            "key": "return",
            "label": "Return",
            "winner": return_winner,
            "leftMetric": left["annualReturn"],
            "rightMetric": right["annualReturn"],
            "detail": "Compares trailing one-year total price return.",
        },
    ]

    return sections


def build_comparison_summary(left_analysis, right_analysis, sections):
    left = left_analysis["overview"]
    right = right_analysis["overview"]
    wins = {"left": 0, "right": 0, "tie": 0}

    for section in sections:
        wins[section["winner"]] += 1

    if wins["left"] > wins["right"]:
        leader = left["symbol"]
        trailing = right["symbol"]
    elif wins["right"] > wins["left"]:
        leader = right["symbol"]
        trailing = left["symbol"]
    else:
        leader = left["symbol"]
        trailing = right["symbol"]

    if wins["left"] == wins["right"]:
        return (
            f"{left['symbol']} and {right['symbol']} are evenly matched across the current lenses, "
            f"so the better choice depends on whether you prioritize valuation discipline, risk containment, or momentum."
        )

    return (
        f"{leader} leads {trailing} across the current comparison scorecard, with the clearest edge coming from "
        f"its stronger balance of return, risk, and valuation signals."
    )


def compare_symbols(left_symbol: str, right_symbol: str):
    left_analysis = analyze_symbol(left_symbol)
    right_analysis = analyze_symbol(right_symbol)

    if left_analysis["overview"]["assetType"] != "stock" or right_analysis["overview"]["assetType"] != "stock":
        raise ValueError("Stock comparison currently supports equities only.")

    sections = build_comparison_sections(left_analysis, right_analysis)
    summary = build_comparison_summary(left_analysis, right_analysis, sections)

    return {
        "left": left_analysis,
        "right": right_analysis,
        "sections": sections,
        "summary": summary,
    }


def compare_symbols_json(left_symbol: str, right_symbol: str) -> str:
    return json.dumps(compare_symbols(left_symbol, right_symbol))
