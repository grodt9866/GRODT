import { pageMeta } from "@/lib/seo";

export const metadata = pageMeta("timesheet/", "My Timesheet | Hard Hat Estimator", "Log your hours, what you worked on and what got done each day, with photos and videos, and send it to your boss.", { noindex: true });

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
