import { Suspense } from "react";
import RepositoryDashboardClient, {
  RepositoryDashboardSkeleton,
} from "@/components/repositories/RepositoryDashboardClient";

export default function RepositoryDashboardPage() {
  return (
    <Suspense fallback={<RepositoryDashboardSkeleton />}>
      <RepositoryDashboardClient />
    </Suspense>
  );
}
