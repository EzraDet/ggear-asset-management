import { Suspense } from "react";
import ReportsContent from "./reports-content";

export const instant = false;

export default function ReportsPage() {
  return (
    <Suspense
      fallback={<div className="p-6 text-sm text-slate-500">Loading...</div>}
    >
      <ReportsContent />
    </Suspense>
  );
}