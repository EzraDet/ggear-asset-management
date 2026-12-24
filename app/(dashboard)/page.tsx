import { Suspense } from "react";
import DashboardContent from "./dashboard-content";

export const instant = false;

export default function DashboardPage() {
  return (
    <Suspense
      fallback={
        <div className="space-y-4">
          <div className="h-32 w-full animate-pulse rounded-2xl bg-slate-100" />
          <div className="h-64 w-full animate-pulse rounded-2xl bg-slate-100" />
        </div>
      }
    >
      <DashboardContent />
    </Suspense>
  );
}