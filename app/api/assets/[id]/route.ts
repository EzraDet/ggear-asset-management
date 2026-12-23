import { NextRequest, NextResponse } from "next/server";
import { query } from "@/lib/db";

export async function GET(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    const assetId = Number(id);

    const sql = `
      SELECT
        a.id,
        a.asset_code AS "assetId",
        COALESCE(c.name, 'Uncategorized') AS category,
        a.description,
        a.brand_model AS "brandModel",
        a.serial_number AS "serialNumber",
        b.name AS branch,
        d.name AS department,
        a.purchase_date AS "purchaseDate",
        a.warranty_until AS "warrantyUntil",
        a.estimated_value_usd AS "estimatedValueUsd",
        a.status
      FROM assets a
      LEFT JOIN asset_categories c ON a.category_id = c.id
      LEFT JOIN branches b ON a.branch_id = b.id
      LEFT JOIN departments d ON a.department_id = d.id
      WHERE a.id = $1
    `;

    const result = await query(sql, [assetId]);
    if (result.rows.length === 0) {
      return NextResponse.json({ error: "Asset not found" }, { status: 404 });
    }

    const timelineResult = await query(
      `SELECT id, event_date AS date, event_type AS type, actor, note
       FROM asset_timeline
       WHERE asset_id = $1
       ORDER BY event_date DESC`,
      [assetId]
    );

    return NextResponse.json({
      asset: result.rows[0],
      timeline: timelineResult.rows,
    });
  } catch (error) {
    console.error("Asset Detail API error:", error);
    return NextResponse.json(
      { error: "Failed to fetch asset detail" },
      { status: 500 }
    );
  }
}