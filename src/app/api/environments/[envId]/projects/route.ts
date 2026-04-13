import { NextResponse } from "next/server";
import { getDb } from "@/lib/db";
import type { Environment, Project } from "@/lib/types";

type Params = { params: Promise<{ envId: string }> };

export async function GET(_req: Request, { params }: Params) {
  const { envId } = await params;
  const id = parseInt(envId, 10);

  const env = getDb()
    .prepare("SELECT * FROM environments WHERE id = ?")
    .get(id) as Environment | undefined;
  if (!env) return NextResponse.json({ error: "Environment not found." }, { status: 404 });

  const projects = getDb()
    .prepare("SELECT * FROM projects WHERE env_id = ? ORDER BY name")
    .all(id) as Project[];

  return NextResponse.json({ projects });
}

export async function POST(request: Request, { params }: Params) {
  const { envId } = await params;
  const envId_num = parseInt(envId, 10);

  const env = getDb()
    .prepare("SELECT * FROM environments WHERE id = ?")
    .get(envId_num) as Environment | undefined;
  if (!env) return NextResponse.json({ error: "Environment not found." }, { status: 404 });

  const body = await request.json().catch(() => null);
  if (!body?.name || !body?.s3_bucket || !body?.s3_key) {
    return NextResponse.json(
      { error: "name, s3_bucket, and s3_key are required." },
      { status: 400 },
    );
  }

  try {
    const project = getDb()
      .prepare(
        `INSERT INTO projects (env_id, name, s3_bucket, s3_key, s3_region)
         VALUES (?, ?, ?, ?, ?)
         RETURNING *`,
      )
      .get(
        envId_num,
        body.name.trim(),
        body.s3_bucket.trim(),
        body.s3_key.trim(),
        body.s3_region?.trim() || null,
      ) as Project;

    return NextResponse.json({ project }, { status: 201 });
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err);
    if (msg.includes("UNIQUE")) {
      return NextResponse.json(
        { error: `A project named "${body.name}" already exists in this environment.` },
        { status: 409 },
      );
    }
    return NextResponse.json({ error: "Database error." }, { status: 500 });
  }
}
