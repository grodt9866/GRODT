import { pageMeta } from "@/lib/seo";

export const metadata = pageMeta("bids/", "Find Public Bids & Get Contractor Bids by State | Hard Hat Estimator", "Public construction bid boards for all 50 states and DC, plus a simple way to send a scope to contractors and compare the bids you get back.");

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
