import { NextResponse } from "next/server";
import { getDb } from "@/lib/db";
import type { Environment } from "@/lib/types";

export async function GET() {
  const db = getDb();
  const envs = db
    .prepare(
      `SELECT e.*, COUNT(p.id) as project_count
       FROM environments e
       LEFT JOIN projects p ON p.env_id = e.id
       GROUP BY e.id
       ORDER BY e.name`,
    )
    .all() as (Environment & { project_count: number })[];

  return NextResponse.json({ environments: envs });
}

export async function POST(request: Request) {
  const body = await request.json().catch(() => null);
  if (!body?.name || !body?.aws_profile) {
    return NextResponse.json(
      { error: "name and aws_profile are required." },
      { status: 400 },
    );
  }

  const db = getDb();
  try {
    const result = db
      .prepare(
        `INSERT INTO environments (name, aws_profile)
         VALUES (?, ?)
         RETURNING *`,
      )
      .get(body.name.trim(), body.aws_profile.trim()) as Environment;

    return NextResponse.json({ environment: result }, { status: 201 });
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err);
    if (msg.includes("UNIQUE")) {
      return NextResponse.json(
        { error: `An environment named "${body.name}" already exists.` },
        { status: 409 },
      );
    }
    return NextResponse.json({ error: "Database error." }, { status: 500 });
  }
}
