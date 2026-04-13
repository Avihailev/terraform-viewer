import { NextResponse } from "next/server";
import { getDb } from "@/lib/db";
import { fetchStateFile, mapAwsError } from "@/lib/s3";
import { parseState } from "@/lib/terraform";
import { getCached, setCached } from "@/lib/cache";
import type { Environment, Project, TerraformResource } from "@/lib/types";

type Params = { params: Promise<{ envId: string }> };

export async function GET(_req: Request, { params }: Params) {
  const { envId } = await params;
  const envId_num = parseInt(envId, 10);

  const env = getDb()
    .prepare("SELECT * FROM environments WHERE id = ?")
    .get(envId_num) as Environment | undefined;
  if (!env) return NextResponse.json({ error: "Environment not found." }, { status: 404 });

  const projects = getDb()
    .prepare("SELECT * FROM projects WHERE env_id = ? ORDER BY name")
    .all(envId_num) as Project[];

  const allResources: TerraformResource[] = [];
  const errors: { projectName: string; error: string; hint?: string }[] = [];

  for (const project of projects) {
    const cached = getCached(project.id);
    if (cached) {
      for (const r of cached.resources) {
        allResources.push({ ...r, projectId: project.id, projectName: project.name });
      }
      continue;
    }

    try {
      const json = await fetchStateFile(
        env.aws_profile,
        project.s3_bucket,
        project.s3_key,
        project.s3_region,
      );
      const { resources, meta } = parseState(json);
      setCached(project.id, resources, meta);
      for (const r of resources) {
        allResources.push({ ...r, projectId: project.id, projectName: project.name });
      }
    } catch (err) {
      const mapped = mapAwsError(err);
      errors.push({ projectName: project.name, ...mapped });
    }
  }

  return NextResponse.json({ resources: allResources, errors });
}
