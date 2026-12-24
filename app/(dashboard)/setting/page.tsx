import { Suspense } from "react";
import SettingContent from "./setting-content";

export const instant = false;

export default function SettingPage() {
  return (
    <Suspense
      fallback={<div className="p-6 text-sm text-slate-500">Loading...</div>}
    >
      <SettingContent />
    </Suspense>
  );
}