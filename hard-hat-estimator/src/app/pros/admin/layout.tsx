import { pageMeta } from "@/lib/seo";

export const metadata = pageMeta("pros/admin/", "Review listings | Hard Hat Estimator", "Manage local pro listings.", { noindex: true });

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
