import { NextRequest, NextResponse } from "next/server";
import { query } from "@/lib/db";

export async function POST(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    const assignmentId = Number(id);

    // ទាញព័ត៌មាន assignment ដើម្បីដឹង asset_id
    const findResult = await query(
      `SELECT asset_id, employee_id, status FROM assignments WHERE id = $1`,
      [assignmentId]
    );

    if (findResult.rows.length === 0) {
      return NextResponse.json(
        { error: "Assignment not found" },
        { status: 404 }
      );
    }

    const { asset_id, employee_id, status } = findResult.rows[0];
    if (status !== "assigned") {
      return NextResponse.json(
        { error: "This assignment is already returned" },
        { status: 400 }
      );
    }

    // ១. Update assignment ទៅជា 'returned'
    await query(
      `UPDATE assignments
       SET status = 'returned', returned_date = CURRENT_DATE
       WHERE id = $1`,
      [assignmentId]
    );

    // ២. Update asset ទៅជា 'available'
    await query(`UPDATE assets SET status = 'available' WHERE id = $1`, [
      asset_id,
    ]);

    // ៣. បញ្ចូល Timeline
    await query(
      `INSERT INTO asset_timeline (asset_id, event_date, event_type, actor, note)
       VALUES ($1, CURRENT_DATE, 'returned', 'Admin', $2)`,
      [asset_id, `Returned from employee ID ${employee_id}`]
    );

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Return Asset API error:", error);
    return NextResponse.json(
      { error: "Failed to return asset" },
      { status: 500 }
    );
  }
}