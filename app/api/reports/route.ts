import { NextRequest, NextResponse } from "next/server";
import { query } from "@/lib/db";

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const type = searchParams.get("type") || "summary";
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

    if (type === "summary") {
      const sql = `
        SELECT
          COALESCE(b.name, 'Unassigned Branch') AS branch,
          COALESCE(d.name, 'Unassigned Dept') AS department,
          COUNT(*)::int AS "totalAssets",
          COUNT(*) FILTER (WHERE a.status = 'assigned')::int AS "assigned",
          COUNT(*) FILTER (WHERE a.status = 'available')::int AS "available",
          COUNT(*) FILTER (WHERE a.status = 'maintenance')::int AS "maintenance",
          COUNT(*) FILTER (WHERE a.status = 'pending_disposal')::int AS "pendingDisposal",
          COALESCE(SUM(a.estimated_value_usd), 0)::numeric AS "estimatedValueUsd"
        FROM assets a
        LEFT JOIN branches b ON a.branch_id = b.id
        LEFT JOIN departments d ON a.department_id = d.id
        ${whereClause}
        GROUP BY b.name, d.name
        ORDER BY b.name, d.name
      `;

      const result = await query(sql, values);
      return NextResponse.json({ rows: result.rows });
    }

    if (type === "assignments") {
      const assignConditions = [...conditions];
      const assignValues = [...values];

      const sql = `
        SELECT
          asg.id AS "recordId",
          a.asset_code AS "assetId",
          a.description AS "assetDescription",
          e.employee_code AS "employeeId",
          e.name AS "employeeName",
          COALESCE(b.name, '-') AS branch,
          asg.assigned_date AS "assignedDate",
          asg.status
        FROM assignments asg
        JOIN assets a ON asg.asset_id = a.id
        JOIN employees e ON asg.employee_id = e.id
        LEFT JOIN branches b ON a.branch_id = b.id
        LEFT JOIN departments d ON a.department_id = d.id
        ${
          assignConditions.length > 0
            ? `WHERE ${assignConditions.join(" AND ")}`
            : ""
        }
        ORDER BY asg.assigned_date DESC
      `;

      const result = await query(sql, assignValues);
      return NextResponse.json({
        rows: result.rows.map((r) => ({
          ...r,
          recordId: `ASG-${r.recordId}`,
          status: r.status === "assigned" ? "Assigned" : "Returned",
        })),
      });
    }

    if (type === "maintenance_disposal") {
      const mdConditions = [
        ...conditions,
        `a.status IN ('maintenance', 'pending_disposal')`,
      ];
      const sql = `
        SELECT
          a.asset_code AS "assetId",
          COALESCE(c.name, 'Uncategorized') AS category,
          a.description,
          COALESCE(b.name, '-') AS branch,
          CASE
            WHEN a.status = 'maintenance' THEN 'Maintenance'
            ELSE 'Pending Disposal'
          END AS condition,
          COALESCE(
            (SELECT MAX(t.event_date)::text FROM asset_timeline t WHERE t.asset_id = a.id),
            a.purchase_date::text,
            '-'
          ) AS "lastUpdated",
          COALESCE(a.estimated_value_usd, 0)::numeric AS "estimatedValueUsd"
        FROM assets a
        LEFT JOIN asset_categories c ON a.category_id = c.id
        LEFT JOIN branches b ON a.branch_id = b.id
        LEFT JOIN departments d ON a.department_id = d.id
        ${
          mdConditions.length > 0
            ? `WHERE ${mdConditions.join(" AND ")}`
            : ""
        }
        ORDER BY a.id ASC
      `;

      const result = await query(sql, values);
      return NextResponse.json({ rows: result.rows });
    }

    return NextResponse.json({ error: "Invalid report type" }, { status: 400 });
  } catch (error) {
    console.error("Reports API error:", error);
    return NextResponse.json(
      { error: "Failed to fetch report data" },
      { status: 500 }
    );
  }
}