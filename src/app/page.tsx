import Navbar from "@/components/Navbar";
import ScrollPortfolio from "@/components/ScrollPortfolio";

export default function HomePage() {
  return (
    <main className="relative min-h-screen bg-paper text-ink">
      <Navbar />
      <ScrollPortfolio />
    </main>
  );
}
