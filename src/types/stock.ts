export type StockMetricKey =
  | "currentPrice"
  | "annualReturn"
  | "volatility"
  | "maxDrawdown"
  | "fiftyTwoWeekHigh"
  | "fiftyTwoWeekLow"
  | "marketCap"
  | "peRatio";

export interface PricePoint {
  date: string;
  close: number;
}

export interface DrawdownPoint {
  date: string;
  drawdown: number;
}

export interface PerformancePeriod {
  label: string;
  return: number | null;
}

export interface StockOverview {
  symbol: string;
  requestedSymbol: string;
  companyName: string;
  assetType: "stock" | "etf";
  sector: string;
  industry: string;
  marketCap: number | null;
  peRatio: number | null;
  forwardPe: number | null;
  currentPrice: number;
  annualReturn: number;
  volatility: number;
  maxDrawdown: number;
  fiftyTwoWeekHigh: number;
  fiftyTwoWeekLow: number;
  priceToBook: number | null;
  priceToSales: number | null;
  pegRatio: number | null;
  beta: number | null;
  debtToEquity: number | null;
  currency: string;
}

export interface PeerComparisonItem {
  symbol: string;
  companyName: string;
  marketCap: number | null;
  peRatio: number | null;
  forwardPe: number | null;
  currentPrice: number;
  annualReturn: number;
  volatility: number;
  maxDrawdown: number;
  priceToBook: number | null;
  priceToSalesTrailing12Months: number | null;
  pegRatio: number | null;
}

export interface RiskFactor {
  label: string;
  value: string;
  impact: string;
  note: string;
}

export interface RiskProfile {
  score: number;
  rating: string;
  summary: string;
  factors: RiskFactor[];
}

export interface ValuationMetric {
  label: string;
  companyValue: number | null;
  peerAverage: number | null;
  premiumPct: number | null;
}

export interface ValuationProfile {
  rating: string;
  summary: string;
  metrics: ValuationMetric[];
}

export interface EtfHolding {
  symbol: string;
  name: string;
  weight: number | null;
}

export interface WeightingItem {
  label: string;
  weight: number;
}

export interface BacktestPoint {
  date: string;
  equity: number;
}

export interface BacktestStrategy {
  key: string;
  label: string;
  totalReturn: number;
  maxDrawdown: number;
  sharpeRatio: number | null;
  tradeCount: number;
  exposureRatio: number;
  history: BacktestPoint[];
}

export interface BacktestProfile {
  summary: string;
  strategies: BacktestStrategy[];
}

export interface PortfolioWeightRange {
  min: number;
  max: number;
}

export interface PortfolioPairingIdea {
  label: string;
  rationale: string;
}

export interface PortfolioRecommendation {
  rating: string;
  role: string;
  suitableFor: string[];
  targetWeightRange: PortfolioWeightRange;
  summary: string;
  strengths: string[];
  watchouts: string[];
  pairingIdeas: PortfolioPairingIdea[];
  rebalanceTriggers: string[];
}

export interface EtfProfile {
  description: string;
  category: string | null;
  family: string | null;
  legalType: string | null;
  expenseRatio: number | null;
  turnover: number | null;
  totalNetAssets: number | null;
  topHoldings: EtfHolding[];
  sectorWeightings: WeightingItem[];
  assetClasses: WeightingItem[];
}

export interface StockAnalysisResponse {
  overview: StockOverview;
  priceHistory: PricePoint[];
  drawdownHistory: DrawdownPoint[];
  performance: PerformancePeriod[];
  backtest: BacktestProfile;
  portfolio: PortfolioRecommendation;
  peers: PeerComparisonItem[];
  risk: RiskProfile;
  valuation: ValuationProfile;
  etf: EtfProfile | null;
  report: string[];
  summary: string;
}

export interface ComparisonSection {
  key: string;
  label: string;
  winner: "left" | "right" | "tie";
  leftMetric: number | null;
  rightMetric: number | null;
  detail: string;
}

export interface StockComparisonResponse {
  left: StockAnalysisResponse;
  right: StockAnalysisResponse;
  sections: ComparisonSection[];
  summary: string;
}
