import { Suspense } from "react";
import UserDashboardClient, {
  UserDashboardSkeleton,
} from "@/components/users/UserDashboardClient";

export default function UserDashboardPage() {
  return (
    <Suspense fallback={<UserDashboardSkeleton />}>
      <UserDashboardClient />
    </Suspense>
  );
}
