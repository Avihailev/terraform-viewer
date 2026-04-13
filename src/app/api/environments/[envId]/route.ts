import { NextResponse } from "next/server";
import { getDb } from "@/lib/db";
import type { Environment, Project } from "@/lib/types";

type Params = { params: Promise<{ envId: string }> };

function getEnv(envId: number): Environment | null {
  return (
    (getDb()
      .prepare("SELECT * FROM environments WHERE id = ?")
      .get(envId) as Environment) ?? null
  );
}

export async function GET(_req: Request, { params }: Params) {
  const { envId } = await params;
  const id = parseInt(envId, 10);
  const env = getEnv(id);
  if (!env) return NextResponse.json({ error: "Environment not found." }, { status: 404 });

  const projects = getDb()
    .prepare("SELECT * FROM projects WHERE env_id = ? ORDER BY name")
    .all(id) as Project[];

  return NextResponse.json({ environment: { ...env, projects } });
}

export async function PUT(request: Request, { params }: Params) {
  const { envId } = await params;
  const id = parseInt(envId, 10);
  const env = getEnv(id);
  if (!env) return NextResponse.json({ error: "Environment not found." }, { status: 404 });

  const body = await request.json().catch(() => ({}));
  const name = body.name?.trim() ?? env.name;
  const aws_profile = body.aws_profile?.trim() ?? env.aws_profile;

  try {
    const updated = getDb()
      .prepare(
        `UPDATE environments
         SET name = ?, aws_profile = ?, updated_at = datetime('now')
         WHERE id = ?
         RETURNING *`,
      )
      .get(name, aws_profile, id) as Environment;

    return NextResponse.json({ environment: updated });
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err);
    if (msg.includes("UNIQUE")) {
      return NextResponse.json(
        { error: `An environment named "${name}" already exists.` },
        { status: 409 },
      );
    }
    return NextResponse.json({ error: "Database error." }, { status: 500 });
  }
}

export async function DELETE(_req: Request, { params }: Params) {
  const { envId } = await params;
  const id = parseInt(envId, 10);
  const env = getEnv(id);
  if (!env) return NextResponse.json({ error: "Environment not found." }, { status: 404 });

  getDb().prepare("DELETE FROM environments WHERE id = ?").run(id);
  return NextResponse.json({ success: true });
}
