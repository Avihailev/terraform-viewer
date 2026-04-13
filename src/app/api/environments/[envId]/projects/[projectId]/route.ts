import { NextResponse } from "next/server";
import { getDb } from "@/lib/db";
import type { Project } from "@/lib/types";

type Params = { params: Promise<{ envId: string; projectId: string }> };

function getProject(envId: number, projectId: number): Project | null {
  return (
    (getDb()
      .prepare("SELECT * FROM projects WHERE id = ? AND env_id = ?")
      .get(projectId, envId) as Project) ?? null
  );
}

export async function GET(_req: Request, { params }: Params) {
  const { envId, projectId } = await params;
  const project = getProject(parseInt(envId, 10), parseInt(projectId, 10));
  if (!project) return NextResponse.json({ error: "Project not found." }, { status: 404 });
  return NextResponse.json({ project });
}

export async function PUT(request: Request, { params }: Params) {
  const { envId, projectId } = await params;
  const envId_num = parseInt(envId, 10);
  const projectId_num = parseInt(projectId, 10);
  const project = getProject(envId_num, projectId_num);
  if (!project) return NextResponse.json({ error: "Project not found." }, { status: 404 });

  const body = await request.json().catch(() => ({}));
  const name = body.name?.trim() ?? project.name;
  const s3_bucket = body.s3_bucket?.trim() ?? project.s3_bucket;
  const s3_key = body.s3_key?.trim() ?? project.s3_key;
  const s3_region =
    body.s3_region !== undefined
      ? body.s3_region?.trim() || null
      : project.s3_region;

  try {
    const updated = getDb()
      .prepare(
        `UPDATE projects
         SET name = ?, s3_bucket = ?, s3_key = ?, s3_region = ?, updated_at = datetime('now')
         WHERE id = ? AND env_id = ?
         RETURNING *`,
      )
      .get(name, s3_bucket, s3_key, s3_region, projectId_num, envId_num) as Project;

    return NextResponse.json({ project: updated });
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err);
    if (msg.includes("UNIQUE")) {
      return NextResponse.json(
        { error: `A project named "${name}" already exists in this environment.` },
        { status: 409 },
      );
    }
    return NextResponse.json({ error: "Database error." }, { status: 500 });
  }
}

export async function DELETE(_req: Request, { params }: Params) {
  const { envId, projectId } = await params;
  const project = getProject(parseInt(envId, 10), parseInt(projectId, 10));
  if (!project) return NextResponse.json({ error: "Project not found." }, { status: 404 });

  getDb().prepare("DELETE FROM projects WHERE id = ?").run(project.id);
  return NextResponse.json({ success: true });
}
