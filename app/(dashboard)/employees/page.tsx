import { Suspense } from "react";
import EmployeesContent from "./employees-content";

export const instant = false;

export default function EmployeesPage() {
  return (
    <Suspense fallback={<div className="p-6">Loading...</div>}>
      <EmployeesContent />
    </Suspense>
  );
}