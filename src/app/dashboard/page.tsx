import { Suspense } from "react";
import { UserDashboardClient } from "@/components/dashboard/user-dashboard-client";

export const dynamic = "force-dynamic";

export default function DashboardPage() {
  return (
    <Suspense fallback={null}>
      <UserDashboardClient />
    </Suspense>
  );
}
