import { NextRequest, NextResponse } from "next/server";
import { query } from "@/lib/db";

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const search = searchParams.get("q")?.trim();
    const branch = searchParams.get("branch");
    const status = searchParams.get("status");

    const conditions: string[] = [];
    const values: any[] = [];

    if (branch && branch !== "all") {
      values.push(branch);
      conditions.push(`b.code = $${values.length}`);
    }
    if (status && status !== "all") {
      values.push(status);
      conditions.push(`a.status = $${values.length}`);
    }
    if (search) {
      values.push(`%${search}%`);
      conditions.push(
        `(a.asset_code ILIKE $${values.length} OR a.description ILIKE $${values.length} OR a.serial_number ILIKE $${values.length})`
      );
    }

    const whereClause =
      conditions.length > 0 ? `WHERE ${conditions.join(" AND ")}` : "";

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
      ${whereClause}
      ORDER BY a.id ASC
    `;

    const result = await query(sql, values);
    return NextResponse.json({ assets: result.rows });
  } catch (error) {
    console.error("Assets API error:", error);
    return NextResponse.json(
      { error: "Failed to fetch assets" },
      { status: 500 }
    );
  }
}