import { NextRequest, NextResponse } from "next/server";
import { query } from "@/lib/db";
import { getSessionUser } from "@/lib/auth/session";

// GET: ទាញបញ្ជីទ្រព្យសម្បត្តិទាំងអស់ (មាន Filter)
export async function GET(request: NextRequest) {
  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const { searchParams } = new URL(request.url);
    const search = searchParams.get("q")?.trim();
    const branch = searchParams.get("branch");
    const department = searchParams.get("department");
    const status = searchParams.get("status");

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
        COALESCE(b.name, '-') AS branch,
        COALESCE(d.name, '-') AS department,
        a.purchase_date AS "purchaseDate",
        a.warranty_until AS "warrantyUntil",
        a.estimated_value_usd AS "estimatedValueUsd",
        a.status
      FROM assets a
      LEFT JOIN asset_categories c ON a.category_id = c.id
      LEFT JOIN branches b ON a.branch_id = b.id
      LEFT JOIN departments d ON a.department_id = d.id
      ${whereClause}
      ORDER BY a.id DESC
    `;

    const result = await query(sql, values);

    return NextResponse.json({
      assets: result.rows.map((row) => ({
        ...row,
        estimatedValueUsd: Number(row.estimatedValueUsd ?? 0),
        status: String(row.status || "available").toLowerCase(),
      })),
    });
  } catch (error) {
    console.error("Assets GET error:", error);
    return NextResponse.json(
      { error: "Failed to fetch assets" },
      { status: 500 }
    );
  }
}

// POST: បង្កើតទ្រព្យសម្បត្តិថ្មី
export async function POST(request: NextRequest) {
  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = await request.json();
    const {
      assetCode,
      category,
      description,
      brandModel,
      serialNumber,
      branch,
      department,
      purchaseDate,
      warrantyUntil,
      estimatedValueUsd,
    } = body;

    if (!assetCode || !description) {
      return NextResponse.json(
        { error: "Asset code and description are required" },
        { status: 400 }
      );
    }

    // រក category_id
    const catResult = await query(
      `SELECT id FROM asset_categories WHERE name = $1 LIMIT 1`,
      [category]
    );
    const categoryId = catResult.rows[0]?.id ?? null;

    // រក branch_id
    const branchResult = await query(
      `SELECT id FROM branches WHERE name = $1 LIMIT 1`,
      [branch]
    );
    const branchId = branchResult.rows[0]?.id ?? null;

    // រក department_id
    const deptResult = await query(
      `SELECT id FROM departments WHERE name = $1 LIMIT 1`,
      [department]
    );
    const departmentId = deptResult.rows[0]?.id ?? null;

    const insertResult = await query(
      `INSERT INTO assets (
        asset_code, category_id, description, brand_model, serial_number,
        branch_id, department_id, purchase_date, warranty_until,
        estimated_value_usd, status
      ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,'available')
      RETURNING id`,
      [
        assetCode,
        categoryId,
        description,
        brandModel || null,
        serialNumber || null,
        branchId,
        departmentId,
        purchaseDate || null,
        warrantyUntil || null,
        estimatedValueUsd || 0,
      ]
    );

    return NextResponse.json(
      { success: true, id: insertResult.rows[0].id },
      { status: 201 }
    );
  } catch (error) {
    console.error("Assets POST error:", error);
    return NextResponse.json(
      { error: "Failed to create asset" },
      { status: 500 }
    );
  }
}