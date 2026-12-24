import { Suspense } from "react";
import NewAssetContent from "./new-asset-content";

export const instant = false;

export default function NewAssetPage() {
  return (
    <Suspense fallback={<div className="p-6">Loading...</div>}>
      <NewAssetContent />
    </Suspense>
  );
}