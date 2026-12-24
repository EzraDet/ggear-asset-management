import { NextRequest, NextResponse } from "next/server";
import { query } from "@/lib/db";
import { getSessionUser } from "@/lib/auth/session";

export async function GET() {
  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const result = await query(`
      SELECT
        e.id,
        e.employee_code AS "employeeId",
        e.name,
        e.job_title AS "jobTitle",
        e.location,
        e.contact,
        b.code AS branch,
        d.code AS department
      FROM employees e
      LEFT JOIN branches b ON e.branch_id = b.id
      LEFT JOIN departments d ON e.department_id = d.id
      ORDER BY e.id ASC
    `);

    return NextResponse.json({ employees: result.rows });
  } catch (error) {
    console.error("Employees GET error:", error);
    return NextResponse.json(
      { error: "Failed to fetch employees" },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = await request.json();
    const { employeeId, name, jobTitle, location, contact, branch, department } =
      body;

    if (!employeeId || !name) {
      return NextResponse.json(
        { error: "Employee ID and Name are required" },
        { status: 400 }
      );
    }

    const branchResult = await query(
      `SELECT id FROM branches WHERE code = $1 LIMIT 1`,
      [branch]
    );
    const branchId = branchResult.rows[0]?.id ?? null;

    const deptResult = await query(
      `SELECT id FROM departments WHERE code = $1 LIMIT 1`,
      [department]
    );
    const departmentId = deptResult.rows[0]?.id ?? null;

    const insertResult = await query(
      `INSERT INTO employees (employee_code, name, job_title, location, contact, branch_id, department_id)
       VALUES ($1,$2,$3,$4,$5,$6,$7)
       RETURNING id`,
      [
        employeeId,
        name,
        jobTitle || null,
        location || null,
        contact || null,
        branchId,
        departmentId,
      ]
    );

    return NextResponse.json(
      { success: true, id: insertResult.rows[0].id },
      { status: 201 }
    );
  } catch (error) {
    console.error("Employees POST error:", error);
    return NextResponse.json(
      { error: "Failed to create employee" },
      { status: 500 }
    );
  }
}