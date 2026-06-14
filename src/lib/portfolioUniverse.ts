export type MarketKey = "us" | "cn" | "hk" | "global";
export type ProfileKey = "conservative" | "balanced" | "growth";
export type AssetTypeFilter = "all" | "ETF" | "Equity";
export type RiskBand = "Low" | "Moderate" | "High";

export type MarketOption = {
  key: MarketKey;
  label: string;
  currency: "USD" | "CNY" | "HKD";
  description: string;
};

export type ProfileOption = {
  key: ProfileKey;
  label: string;
  subtitle: string;
};

export type PortfolioUniverseItem = {
  symbol: string;
  name: string;
  market: MarketKey;
  marketLabel: string;
  assetType: "ETF" | "Equity";
  category: string;
  sector: string;
  risk: RiskBand;
  anchor: boolean;
  profileBias: ProfileKey[];
  role: string;
};

export type PortfolioFilters = {
  marketKey: MarketKey;
  profileKey: ProfileKey;
  assetType: AssetTypeFilter;
  sector: string;
  maxRisk: RiskBand;
};

export type RecommendedAllocation = PortfolioUniverseItem & {
  score: number;
  weight: number;
  budgetAmount: number;
};

export const MARKET_OPTIONS: MarketOption[] = [
  { key: "us", label: "US", currency: "USD", description: "US ETFs and large-cap leaders." },
  { key: "cn", label: "A-Share", currency: "CNY", description: "Mainland China funds and blue chips." },
  { key: "hk", label: "Hong Kong", currency: "HKD", description: "Hong Kong-listed leaders and trackers." },
  { key: "global", label: "Global Mix", currency: "USD", description: "Cross-market diversified starter basket." },
];

export const PROFILE_OPTIONS: ProfileOption[] = [
  {
    key: "conservative",
    label: "Conservative",
    subtitle: "For beginners who want stability first and smoother drawdowns.",
  },
  {
    key: "balanced",
    label: "Balanced",
    subtitle: "A more practical middle ground between compounding and staying power.",
  },
  {
    key: "growth",
    label: "Growth",
    subtitle: "For longer-horizon investors willing to accept bigger swings.",
  },
];

const UNIVERSE: PortfolioUniverseItem[] = [
  { symbol: "VOO", name: "S&P 500 ETF", market: "us", marketLabel: "US ETF", assetType: "ETF", category: "Core ETF", sector: "Broad Market", risk: "Moderate", anchor: true, profileBias: ["conservative", "balanced", "growth"], role: "Main US equity core" },
  { symbol: "VTI", name: "Total US Market ETF", market: "us", marketLabel: "US ETF", assetType: "ETF", category: "Core ETF", sector: "Broad Market", risk: "Moderate", anchor: true, profileBias: ["conservative", "balanced", "growth"], role: "Broader US market spread" },
  { symbol: "QQQ", name: "Nasdaq 100 ETF", market: "us", marketLabel: "US ETF", assetType: "ETF", category: "Growth ETF", sector: "Technology", risk: "High", anchor: false, profileBias: ["balanced", "growth"], role: "US growth and innovation sleeve" },
  { symbol: "VXUS", name: "International Equity ETF", market: "us", marketLabel: "US ETF", assetType: "ETF", category: "Global ETF", sector: "International", risk: "Moderate", anchor: false, profileBias: ["balanced", "growth"], role: "Non-US diversification" },
  { symbol: "BND", name: "US Bond Market ETF", market: "us", marketLabel: "US ETF", assetType: "ETF", category: "Bond ETF", sector: "Fixed Income", risk: "Low", anchor: true, profileBias: ["conservative", "balanced"], role: "Portfolio stabilizer" },
  { symbol: "SGOV", name: "Short Treasury ETF", market: "us", marketLabel: "US ETF", assetType: "ETF", category: "Cash ETF", sector: "Fixed Income", risk: "Low", anchor: true, profileBias: ["conservative", "balanced"], role: "Cash-like reserve" },
  { symbol: "GLD", name: "Gold ETF", market: "us", marketLabel: "US ETF", assetType: "ETF", category: "Hedge ETF", sector: "Commodities", risk: "Moderate", anchor: false, profileBias: ["conservative", "balanced"], role: "Stress hedge" },
  { symbol: "AAPL", name: "Apple", market: "us", marketLabel: "US Equity", assetType: "Equity", category: "Mega-Cap Tech", sector: "Technology", risk: "Moderate", anchor: false, profileBias: ["balanced", "growth"], role: "Quality tech compounder" },
  { symbol: "MSFT", name: "Microsoft", market: "us", marketLabel: "US Equity", assetType: "Equity", category: "Mega-Cap Tech", sector: "Technology", risk: "Moderate", anchor: false, profileBias: ["balanced", "growth"], role: "Cloud and software quality" },
  { symbol: "NVDA", name: "NVIDIA", market: "us", marketLabel: "US Equity", assetType: "Equity", category: "Semiconductor", sector: "Technology", risk: "High", anchor: false, profileBias: ["growth"], role: "AI growth sleeve" },
  { symbol: "AMZN", name: "Amazon", market: "us", marketLabel: "US Equity", assetType: "Equity", category: "Consumer / Cloud", sector: "Consumer", risk: "High", anchor: false, profileBias: ["growth"], role: "Consumer and cloud growth" },
  { symbol: "GOOGL", name: "Alphabet", market: "us", marketLabel: "US Equity", assetType: "Equity", category: "Platform / AI", sector: "Technology", risk: "Moderate", anchor: false, profileBias: ["balanced", "growth"], role: "Platform and AI quality" },
  { symbol: "META", name: "Meta Platforms", market: "us", marketLabel: "US Equity", assetType: "Equity", category: "Platform / Ads", sector: "Technology", risk: "High", anchor: false, profileBias: ["growth"], role: "Platform and ad cycle growth" },
  { symbol: "BRK.B", name: "Berkshire Hathaway", market: "us", marketLabel: "US Equity", assetType: "Equity", category: "Quality Conglomerate", sector: "Financials", risk: "Moderate", anchor: false, profileBias: ["conservative", "balanced"], role: "Quality all-weather equity" },
  { symbol: "JPM", name: "JPMorgan Chase", market: "us", marketLabel: "US Equity", assetType: "Equity", category: "Financials", sector: "Financials", risk: "Moderate", anchor: false, profileBias: ["balanced"], role: "Financial sector ballast" },
  { symbol: "XOM", name: "Exxon Mobil", market: "us", marketLabel: "US Equity", assetType: "Equity", category: "Energy", sector: "Energy", risk: "Moderate", anchor: false, profileBias: ["balanced"], role: "Energy and inflation sensitivity" },
  { symbol: "AVGO", name: "Broadcom", market: "us", marketLabel: "US Equity", assetType: "Equity", category: "Semiconductor", sector: "Technology", risk: "High", anchor: false, profileBias: ["growth"], role: "AI infrastructure complement" },
  { symbol: "COST", name: "Costco", market: "us", marketLabel: "US Equity", assetType: "Equity", category: "Defensive Consumer", sector: "Consumer", risk: "Moderate", anchor: false, profileBias: ["conservative", "balanced"], role: "Defensive quality consumer" },

  { symbol: "510300", name: "CSI 300 ETF", market: "cn", marketLabel: "A-Share ETF", assetType: "ETF", category: "Core ETF", sector: "Broad Market", risk: "Moderate", anchor: true, profileBias: ["conservative", "balanced", "growth"], role: "Domestic large-cap core" },
  { symbol: "510500", name: "CSI 500 ETF", market: "cn", marketLabel: "A-Share ETF", assetType: "ETF", category: "Breadth ETF", sector: "Broad Market", risk: "High", anchor: false, profileBias: ["balanced", "growth"], role: "Mid-cap breadth" },
  { symbol: "512100", name: "Growth Beta ETF", market: "cn", marketLabel: "A-Share ETF", assetType: "ETF", category: "Growth ETF", sector: "Growth", risk: "High", anchor: false, profileBias: ["balanced", "growth"], role: "Higher beta growth sleeve" },
  { symbol: "511010", name: "China Government Bond ETF", market: "cn", marketLabel: "A-Share ETF", assetType: "ETF", category: "Bond ETF", sector: "Fixed Income", risk: "Low", anchor: true, profileBias: ["conservative", "balanced"], role: "Defensive bond sleeve" },
  { symbol: "159934", name: "Gold ETF", market: "cn", marketLabel: "A-Share ETF", assetType: "ETF", category: "Hedge ETF", sector: "Commodities", risk: "Moderate", anchor: false, profileBias: ["conservative", "balanced"], role: "Inflation and stress hedge" },
  { symbol: "600519", name: "Kweichow Moutai", market: "cn", marketLabel: "A-Share Equity", assetType: "Equity", category: "Consumer Leader", sector: "Consumer", risk: "Moderate", anchor: false, profileBias: ["conservative", "balanced", "growth"], role: "Quality consumption anchor" },
  { symbol: "000858", name: "Wuliangye", market: "cn", marketLabel: "A-Share Equity", assetType: "Equity", category: "Consumer Leader", sector: "Consumer", risk: "Moderate", anchor: false, profileBias: ["balanced"], role: "Consumer complement" },
  { symbol: "300750", name: "CATL", market: "cn", marketLabel: "A-Share Equity", assetType: "Equity", category: "New Energy", sector: "Industrials", risk: "High", anchor: false, profileBias: ["balanced", "growth"], role: "Energy transition leader" },
  { symbol: "002594", name: "BYD", market: "cn", marketLabel: "A-Share Equity", assetType: "Equity", category: "EV / Manufacturing", sector: "Industrials", risk: "High", anchor: false, profileBias: ["growth"], role: "EV and manufacturing growth" },
  { symbol: "601318", name: "Ping An Insurance", market: "cn", marketLabel: "A-Share Equity", assetType: "Equity", category: "Financials", sector: "Financials", risk: "Moderate", anchor: false, profileBias: ["balanced"], role: "Financial sector ballast" },
  { symbol: "688981", name: "SMIC", market: "cn", marketLabel: "A-Share Equity", assetType: "Equity", category: "Semiconductor", sector: "Technology", risk: "High", anchor: false, profileBias: ["growth"], role: "Domestic semiconductor exposure" },
  { symbol: "601899", name: "Zijin Mining", market: "cn", marketLabel: "A-Share Equity", assetType: "Equity", category: "Resources", sector: "Materials", risk: "High", anchor: false, profileBias: ["growth"], role: "Commodity cycle sleeve" },
  { symbol: "000333", name: "Midea Group", market: "cn", marketLabel: "A-Share Equity", assetType: "Equity", category: "Industrial Consumer", sector: "Industrials", risk: "Moderate", anchor: false, profileBias: ["balanced"], role: "Industrial quality sleeve" },
  { symbol: "600036", name: "China Merchants Bank", market: "cn", marketLabel: "A-Share Equity", assetType: "Equity", category: "Financials", sector: "Financials", risk: "Moderate", anchor: false, profileBias: ["balanced"], role: "Banking quality anchor" },
  { symbol: "600276", name: "Jiangsu Hengrui", market: "cn", marketLabel: "A-Share Equity", assetType: "Equity", category: "Healthcare", sector: "Healthcare", risk: "Moderate", anchor: false, profileBias: ["balanced"], role: "Healthcare growth quality" },
  { symbol: "002415", name: "Hikvision", market: "cn", marketLabel: "A-Share Equity", assetType: "Equity", category: "Technology", sector: "Technology", risk: "High", anchor: false, profileBias: ["growth"], role: "Technology hardware exposure" },
  { symbol: "603259", name: "WuXi AppTec", market: "cn", marketLabel: "A-Share Equity", assetType: "Equity", category: "Healthcare Services", sector: "Healthcare", risk: "High", anchor: false, profileBias: ["growth"], role: "Healthcare services growth" },
  { symbol: "601012", name: "LONGi Green Energy", market: "cn", marketLabel: "A-Share Equity", assetType: "Equity", category: "Renewables", sector: "Industrials", risk: "High", anchor: false, profileBias: ["growth"], role: "Renewables manufacturing" },

  { symbol: "2800.HK", name: "Tracker Fund of Hong Kong", market: "hk", marketLabel: "HK ETF", assetType: "ETF", category: "Core ETF", sector: "Broad Market", risk: "Moderate", anchor: true, profileBias: ["conservative", "balanced", "growth"], role: "Broad Hong Kong core" },
  { symbol: "2823.HK", name: "iShares A50 China ETF", market: "hk", marketLabel: "HK ETF", assetType: "ETF", category: "China ETF", sector: "Broad Market", risk: "Moderate", anchor: false, profileBias: ["conservative", "balanced"], role: "China large-cap sleeve" },
  { symbol: "3110.HK", name: "Global Bond / Treasury ETF", market: "hk", marketLabel: "HK ETF", assetType: "ETF", category: "Bond ETF", sector: "Fixed Income", risk: "Low", anchor: true, profileBias: ["conservative", "balanced"], role: "Defensive stabilizer" },
  { symbol: "0700.HK", name: "Tencent", market: "hk", marketLabel: "HK Equity", assetType: "Equity", category: "Platform Leader", sector: "Technology", risk: "Moderate", anchor: false, profileBias: ["balanced", "growth"], role: "Platform and cash-flow growth" },
  { symbol: "9988.HK", name: "Alibaba", market: "hk", marketLabel: "HK Equity", assetType: "Equity", category: "Platform / Commerce", sector: "Technology", risk: "High", anchor: false, profileBias: ["balanced", "growth"], role: "Consumer-tech sleeve" },
  { symbol: "3690.HK", name: "Meituan", market: "hk", marketLabel: "HK Equity", assetType: "Equity", category: "Consumer Platform", sector: "Consumer", risk: "High", anchor: false, profileBias: ["growth"], role: "Domestic platform growth" },
  { symbol: "1810.HK", name: "Xiaomi", market: "hk", marketLabel: "HK Equity", assetType: "Equity", category: "Hardware Ecosystem", sector: "Technology", risk: "High", anchor: false, profileBias: ["growth"], role: "Hardware ecosystem growth" },
  { symbol: "0005.HK", name: "HSBC Holdings", market: "hk", marketLabel: "HK Equity", assetType: "Equity", category: "Financials", sector: "Financials", risk: "Moderate", anchor: false, profileBias: ["conservative", "balanced"], role: "Dividend and financial ballast" },
  { symbol: "0941.HK", name: "China Mobile", market: "hk", marketLabel: "HK Equity", assetType: "Equity", category: "Defensive Telecom", sector: "Telecom", risk: "Low", anchor: false, profileBias: ["conservative", "balanced"], role: "Defensive cash-flow sleeve" },
  { symbol: "0388.HK", name: "HKEX", market: "hk", marketLabel: "HK Equity", assetType: "Equity", category: "Exchange Infrastructure", sector: "Financials", risk: "Moderate", anchor: false, profileBias: ["balanced", "growth"], role: "Capital market leverage" },
  { symbol: "1299.HK", name: "AIA Group", market: "hk", marketLabel: "HK Equity", assetType: "Equity", category: "Insurance", sector: "Financials", risk: "Moderate", anchor: false, profileBias: ["balanced"], role: "Insurance quality sleeve" },
  { symbol: "2318.HK", name: "Ping An", market: "hk", marketLabel: "HK Equity", assetType: "Equity", category: "Financials", sector: "Financials", risk: "Moderate", anchor: false, profileBias: ["balanced"], role: "China financial exposure" },
  { symbol: "9618.HK", name: "JD.com", market: "hk", marketLabel: "HK Equity", assetType: "Equity", category: "E-commerce", sector: "Consumer", risk: "High", anchor: false, profileBias: ["growth"], role: "Consumer growth sleeve" },
  { symbol: "9888.HK", name: "Baidu", market: "hk", marketLabel: "HK Equity", assetType: "Equity", category: "Search / AI", sector: "Technology", risk: "High", anchor: false, profileBias: ["growth"], role: "AI and search exposure" },
  { symbol: "1024.HK", name: "Kuaishou", market: "hk", marketLabel: "HK Equity", assetType: "Equity", category: "Social / Video", sector: "Technology", risk: "High", anchor: false, profileBias: ["growth"], role: "Social platform beta" },
  { symbol: "0669.HK", name: "Techtronic", market: "hk", marketLabel: "HK Equity", assetType: "Equity", category: "Industrial Growth", sector: "Industrials", risk: "Moderate", anchor: false, profileBias: ["balanced"], role: "Industrial growth quality" },
  { symbol: "0016.HK", name: "Sun Hung Kai", market: "hk", marketLabel: "HK Equity", assetType: "Equity", category: "Property", sector: "Real Estate", risk: "Moderate", anchor: false, profileBias: ["conservative"], role: "Property and yield sleeve" },
  { symbol: "0688.HK", name: "China Overseas", market: "hk", marketLabel: "HK Equity", assetType: "Equity", category: "Property", sector: "Real Estate", risk: "Moderate", anchor: false, profileBias: ["conservative"], role: "Property exposure" },

  { symbol: "VT", name: "Global Equity ETF", market: "global", marketLabel: "US ETF", assetType: "ETF", category: "Global Core ETF", sector: "Global", risk: "Moderate", anchor: true, profileBias: ["conservative", "balanced", "growth"], role: "Primary global core" },
  { symbol: "VOO", name: "S&P 500 ETF", market: "global", marketLabel: "US ETF", assetType: "ETF", category: "US Core ETF", sector: "US", risk: "Moderate", anchor: false, profileBias: ["balanced", "growth"], role: "US quality sleeve" },
  { symbol: "QQQ", name: "Nasdaq 100 ETF", market: "global", marketLabel: "US ETF", assetType: "ETF", category: "US Growth ETF", sector: "US Technology", risk: "High", anchor: false, profileBias: ["growth"], role: "US innovation sleeve" },
  { symbol: "BND", name: "US Bond Market ETF", market: "global", marketLabel: "US ETF", assetType: "ETF", category: "Bond ETF", sector: "Fixed Income", risk: "Low", anchor: true, profileBias: ["conservative", "balanced"], role: "Defensive ballast" },
  { symbol: "GLD", name: "Gold ETF", market: "global", marketLabel: "US ETF", assetType: "ETF", category: "Hedge ETF", sector: "Commodities", risk: "Moderate", anchor: false, profileBias: ["conservative", "balanced"], role: "Stress hedge" },
  { symbol: "510300", name: "CSI 300 ETF", market: "global", marketLabel: "A-Share ETF", assetType: "ETF", category: "China Core ETF", sector: "China", risk: "Moderate", anchor: false, profileBias: ["balanced", "growth"], role: "China core sleeve" },
  { symbol: "600519", name: "Kweichow Moutai", market: "global", marketLabel: "A-Share Equity", assetType: "Equity", category: "China Quality", sector: "China Consumer", risk: "Moderate", anchor: false, profileBias: ["balanced"], role: "China quality anchor" },
  { symbol: "300750", name: "CATL", market: "global", marketLabel: "A-Share Equity", assetType: "Equity", category: "China Growth", sector: "China Industrials", risk: "High", anchor: false, profileBias: ["growth"], role: "China growth sleeve" },
  { symbol: "2800.HK", name: "Tracker Fund of Hong Kong", market: "global", marketLabel: "HK ETF", assetType: "ETF", category: "Hong Kong Core ETF", sector: "Hong Kong", risk: "Moderate", anchor: false, profileBias: ["balanced"], role: "Hong Kong sleeve" },
  { symbol: "0700.HK", name: "Tencent", market: "global", marketLabel: "HK Equity", assetType: "Equity", category: "Hong Kong Platform", sector: "Hong Kong Technology", risk: "Moderate", anchor: false, profileBias: ["balanced", "growth"], role: "Hong Kong platform leader" },
  { symbol: "9988.HK", name: "Alibaba", market: "global", marketLabel: "HK Equity", assetType: "Equity", category: "Hong Kong Tech", sector: "Hong Kong Technology", risk: "High", anchor: false, profileBias: ["growth"], role: "China tech satellite" },
  { symbol: "AAPL", name: "Apple", market: "global", marketLabel: "US Equity", assetType: "Equity", category: "US Quality", sector: "US Technology", risk: "Moderate", anchor: false, profileBias: ["balanced", "growth"], role: "US quality mega-cap" },
  { symbol: "MSFT", name: "Microsoft", market: "global", marketLabel: "US Equity", assetType: "Equity", category: "US Quality", sector: "US Technology", risk: "Moderate", anchor: false, profileBias: ["balanced", "growth"], role: "US cloud quality sleeve" },
  { symbol: "NVDA", name: "NVIDIA", market: "global", marketLabel: "US Equity", assetType: "Equity", category: "US Growth", sector: "US Technology", risk: "High", anchor: false, profileBias: ["growth"], role: "AI growth sleeve" },
  { symbol: "VXUS", name: "International Equity ETF", market: "global", marketLabel: "US ETF", assetType: "ETF", category: "Global Diversifier", sector: "International", risk: "Moderate", anchor: false, profileBias: ["balanced"], role: "International diversification" },
  { symbol: "SGOV", name: "Short Treasury ETF", market: "global", marketLabel: "US ETF", assetType: "ETF", category: "Cash ETF", sector: "Fixed Income", risk: "Low", anchor: true, profileBias: ["conservative", "balanced"], role: "Liquidity reserve" },
];

const RISK_ORDER: RiskBand[] = ["Low", "Moderate", "High"];

export function getMarketUniverse(marketKey: MarketKey) {
  return UNIVERSE.filter((item) => item.market === marketKey);
}

export function getAvailableSectors(marketKey: MarketKey) {
  return Array.from(new Set(getMarketUniverse(marketKey).map((item) => item.sector))).sort();
}

export function filterUniverse(filters: PortfolioFilters) {
  const maxRiskIndex = RISK_ORDER.indexOf(filters.maxRisk);
  return getMarketUniverse(filters.marketKey).filter((item) => {
    if (filters.assetType !== "all" && item.assetType !== filters.assetType) {
      return false;
    }
    if (filters.sector !== "all" && item.sector !== filters.sector) {
      return false;
    }
    return RISK_ORDER.indexOf(item.risk) <= maxRiskIndex;
  });
}

function scoreItem(item: PortfolioUniverseItem, profileKey: ProfileKey) {
  let score = 30;
  if (item.anchor) {
    score += 18;
  }
  if (item.profileBias.includes(profileKey)) {
    score += 16;
  }
  if (profileKey === "conservative") {
    score += item.assetType === "ETF" ? 14 : -3;
    score += item.risk === "Low" ? 16 : item.risk === "Moderate" ? 7 : -10;
  }
  if (profileKey === "balanced") {
    score += item.assetType === "ETF" ? 8 : 6;
    score += item.risk === "Low" ? 6 : item.risk === "Moderate" ? 10 : 1;
  }
  if (profileKey === "growth") {
    score += item.assetType === "Equity" ? 14 : 4;
    score += item.risk === "High" ? 12 : item.risk === "Moderate" ? 8 : -4;
  }
  return score;
}

export function scoreUniverseItem(item: PortfolioUniverseItem, profileKey: ProfileKey) {
  return scoreItem(item, profileKey);
}

function allocateWeights(items: Array<PortfolioUniverseItem & { score: number }>, profileKey: ProfileKey, budget: number) {
  const weighted = items.map((item) => {
    let weightScore = item.score;
    if (item.anchor) {
      weightScore += 8;
    }
    if (profileKey === "conservative" && item.assetType === "ETF") {
      weightScore += 6;
    }
    if (profileKey === "growth" && item.assetType === "Equity") {
      weightScore += 8;
    }
    return { ...item, weightScore };
  });

  const totalScore = weighted.reduce((sum, item) => sum + item.weightScore, 0);
  const rawWeights = weighted.map((item) => ({
    ...item,
    rawWeight: (item.weightScore / totalScore) * 100,
  }));
  const floored = rawWeights.map((item) => ({
    ...item,
    weight: Math.max(6, Math.floor(item.rawWeight)),
  }));
  let remaining = 100 - floored.reduce((sum, item) => sum + item.weight, 0);

  const rankedByFraction = rawWeights
    .map((item, index) => ({
      index,
      fraction: item.rawWeight - Math.floor(item.rawWeight),
    }))
    .sort((left, right) => right.fraction - left.fraction);

  for (const candidate of rankedByFraction) {
    if (remaining <= 0) {
      break;
    }
    floored[candidate.index].weight += 1;
    remaining -= 1;
  }

  if (remaining < 0) {
    const adjustable = [...floored]
      .map((item, index) => ({ index, weight: item.weight }))
      .sort((left, right) => right.weight - left.weight);
    for (const candidate of adjustable) {
      while (remaining < 0 && floored[candidate.index].weight > 4) {
        floored[candidate.index].weight -= 1;
        remaining += 1;
      }
      if (remaining === 0) {
        break;
      }
    }
  }

  return floored.map((item) => ({
    ...item,
    budgetAmount: budget > 0 ? Math.round((budget * item.weight) / 100) : 0,
  }));
}

export function rebalanceCustomBasket(
  items: PortfolioUniverseItem[],
  profileKey: ProfileKey,
  budget: number
) {
  const scored = items.map((item) => ({
    ...item,
    score: scoreItem(item, profileKey),
  }));
  return allocateWeights(scored, profileKey, budget).sort((left, right) => right.weight - left.weight);
}

export function buildRecommendedBasket(filters: PortfolioFilters, budget: number) {
  const filtered = filterUniverse(filters);
  const pool = filtered.length >= 5 ? filtered : getMarketUniverse(filters.marketKey);
  const sorted = pool
    .map((item) => ({ ...item, score: scoreItem(item, filters.profileKey) }))
    .sort((left, right) => right.score - left.score);

  const targetCount = filters.profileKey === "conservative" ? 5 : filters.profileKey === "balanced" ? 6 : 7;
  const selected: Array<PortfolioUniverseItem & { score: number }> = [];
  const sectorCounts = new Map<string, number>();

  for (const item of sorted) {
    const duplicateSectorLimit = filters.profileKey === "growth" ? 3 : 2;
    const sectorCount = sectorCounts.get(item.sector) ?? 0;
    if (selected.length >= targetCount) {
      break;
    }
    if (sectorCount >= duplicateSectorLimit && !item.anchor) {
      continue;
    }
    selected.push(item);
    sectorCounts.set(item.sector, sectorCount + 1);
  }

  const finalSelection = selected.length >= 4 ? selected : sorted.slice(0, targetCount);
  return allocateWeights(finalSelection, filters.profileKey, budget).sort((left, right) => right.weight - left.weight);
}
