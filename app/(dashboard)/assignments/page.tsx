import { Suspense } from "react";
import AssignmentsContent from "./assignments-content";

export const instant = false;

export default function AssignmentsPage() {
  return (
    <Suspense fallback={<div className="p-6">Loading...</div>}>
      <AssignmentsContent />
    </Suspense>
  );
}