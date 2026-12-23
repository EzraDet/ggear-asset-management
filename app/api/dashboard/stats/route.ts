import { NextRequest, NextResponse } from "next/server";
import { query } from "@/lib/db";

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const branch = searchParams.get("branch");
    const department = searchParams.get("department");

    const conditions: string[] = [];
    const values: any[] = [];

    if (branch && branch !== "all") {
      values.push(branch);
      conditions.push(`b.code = $${values.length}`);
    }
    if (department && department !== "all") {
      values.push(department);
      conditions.push(`d.code = $${values.length}`);
    }

    const whereClause =
      conditions.length > 0 ? `WHERE ${conditions.join(" AND ")}` : "";

    const sql = `
      SELECT
        COUNT(*)::int AS "totalAssets",
        COUNT(*) FILTER (WHERE a.status = 'assigned')::int AS "assigned",
        COUNT(*) FILTER (WHERE a.status = 'available')::int AS "available",
        COUNT(*) FILTER (WHERE a.status = 'maintenance')::int AS "maintenance",
        COUNT(*) FILTER (WHERE a.status = 'pending_disposal')::int AS "pendingDisposal"
      FROM assets a
      LEFT JOIN branches b ON a.branch_id = b.id
      LEFT JOIN departments d ON a.department_id = d.id
      ${whereClause}
    `;

    const result = await query(sql, values);
    return NextResponse.json(result.rows[0]);
  } catch (error) {
    console.error("Stats API error:", error);
    return NextResponse.json({ error: "DB error" }, { status: 500 });
  }
}