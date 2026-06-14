import AppModeNav from "@/components/AppModeNav";
import StarterPortfolioPlanner from "@/components/StarterPortfolioPlanner";

export default function PortfolioPage() {
  return (
    <main className="mx-auto flex min-h-screen w-full max-w-6xl flex-col px-4 py-10 sm:px-6 lg:px-8">
      <AppModeNav
        items={[
          { href: "/", label: "Home", hint: "Choose a research workflow." },
          { href: "/portfolio", label: "Portfolio", hint: "Beginner-friendly portfolio recommendation.", active: true },
          { href: "/analyze/AAPL", label: "Analyze", hint: "Single stock or ETF deep dive." },
          { href: "/compare/AAPL/MSFT", label: "Compare", hint: "Two-stock scorecard and strategy view." },
        ]}
      />

      <StarterPortfolioPlanner />
    </main>
  );
}
