import { Suspense } from "react";
import AssignmentHistoryContent from "./history-content";

export const instant = false;

export default function AssignmentHistoryPage() {
  return (
    <Suspense fallback={<div className="p-6">Loading history...</div>}>
      <AssignmentHistoryContent />
    </Suspense>
  );
}