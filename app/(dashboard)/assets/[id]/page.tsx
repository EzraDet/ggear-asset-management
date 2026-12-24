import { Suspense } from "react";
import AssetDetailContent from "./asset-detail-content";

export const instant = false;

export default function AssetDetailPage() {
  return (
    <Suspense
      fallback={
        <div className="space-y-4">
          <div className="h-8 w-48 animate-pulse rounded-lg bg-slate-100" />
          <div className="h-40 w-full animate-pulse rounded-2xl bg-slate-100" />
          <div className="h-64 w-full animate-pulse rounded-2xl bg-slate-100" />
        </div>
      }
    >
      <AssetDetailContent />
    </Suspense>
  );
}