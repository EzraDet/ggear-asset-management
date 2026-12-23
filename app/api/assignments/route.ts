import { NextRequest, NextResponse } from "next/server";
import { query } from "@/lib/db";

// GET: ទាញបញ្ជីការចាត់ចែងទាំងអស់
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const status = searchParams.get("status");
    const q = searchParams.get("q")?.trim();

    const conditions: string[] = [];
    const values: any[] = [];

    if (status && status !== "all") {
      values.push(status);
      conditions.push(`asg.status = $${values.length}`);
    }
    if (q) {
      values.push(`%${q}%`);
      conditions.push(
        `(a.asset_code ILIKE $${values.length} OR a.description ILIKE $${values.length} OR e.employee_code ILIKE $${values.length} OR e.name ILIKE $${values.length})`
      );
    }

    const whereClause =
      conditions.length > 0 ? `WHERE ${conditions.join(" AND ")}` : "";

    const sql = `
      SELECT
        asg.id,
        a.asset_code AS "assetId",
        a.description AS "assetDescription",
        e.employee_code AS "employeeId",
        e.name AS "employeeName",
        b.name AS branch,
        asg.assigned_date AS "assignedDate",
        asg.returned_date AS "returnedDate",
        asg.status,
        asg.note
      FROM assignments asg
      JOIN assets a ON asg.asset_id = a.id
      JOIN employees e ON asg.employee_id = e.id
      LEFT JOIN branches b ON a.branch_id = b.id
      ${whereClause}
      ORDER BY asg.assigned_date DESC, asg.id DESC
    `;

    const result = await query(sql, values);
    return NextResponse.json({ assignments: result.rows });
  } catch (error) {
    console.error("Assignments GET error:", error);
    return NextResponse.json(
      { error: "Failed to fetch assignments" },
      { status: 500 }
    );
  }
}

// POST: បង្កើតការចាត់ចែងថ្មី
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { assetId, employeeId, note } = body;

    if (!assetId || !employeeId) {
      return NextResponse.json(
        { error: "Asset and Employee are required" },
        { status: 400 }
      );
    }

    // ១. បង្កើត Assignment ថ្មី
    const insertResult = await query(
      `INSERT INTO assignments (asset_id, employee_id, assigned_date, status, note)
       VALUES ($1, $2, CURRENT_DATE, 'assigned', $3)
       RETURNING id`,
      [assetId, employeeId, note || null]
    );

    // ២. Update status របស់ Asset ទៅជា 'assigned'
    await query(`UPDATE assets SET status = 'assigned' WHERE id = $1`, [
      assetId,
    ]);

    // ៣. បញ្ចូល Timeline
    await query(
      `INSERT INTO asset_timeline (asset_id, event_date, event_type, actor, note)
       VALUES ($1, CURRENT_DATE, 'assigned', 'Admin', $2)`,
      [
        assetId,
        `Assigned to employee ID ${employeeId}` + (note ? ` - ${note}` : ""),
      ]
    );

    return NextResponse.json(
      { success: true, id: insertResult.rows[0].id },
      { status: 201 }
    );
  } catch (error) {
    console.error("Assignments POST error:", error);
    return NextResponse.json(
      { error: "Failed to create assignment" },
      { status: 500 }
    );
  }
}