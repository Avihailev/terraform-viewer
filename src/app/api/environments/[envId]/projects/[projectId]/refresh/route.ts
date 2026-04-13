import { NextResponse } from "next/server";
import { getDb } from "@/lib/db";
import { invalidate } from "@/lib/cache";
import type { Project } from "@/lib/types";

type Params = { params: Promise<{ envId: string; projectId: string }> };

export async function POST(_req: Request, { params }: Params) {
  const { envId, projectId } = await params;
  const projectId_num = parseInt(projectId, 10);

  const project = getDb()
    .prepare("SELECT * FROM projects WHERE id = ? AND env_id = ?")
    .get(projectId_num, parseInt(envId, 10)) as Project | undefined;
  if (!project) return NextResponse.json({ error: "Project not found." }, { status: 404 });

  invalidate(projectId_num);
  return NextResponse.json({ success: true });
}
