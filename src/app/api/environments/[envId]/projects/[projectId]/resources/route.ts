import { NextResponse } from "next/server";
import { getDb } from "@/lib/db";
import { fetchStateFile, mapAwsError } from "@/lib/s3";
import { parseState, parseStateError } from "@/lib/terraform";
import { getCached, setCached } from "@/lib/cache";
import type { Environment, Project } from "@/lib/types";

type Params = { params: Promise<{ envId: string; projectId: string }> };

export async function GET(_req: Request, { params }: Params) {
  const { envId, projectId } = await params;
  const envId_num = parseInt(envId, 10);
  const projectId_num = parseInt(projectId, 10);

  const project = getDb()
    .prepare("SELECT * FROM projects WHERE id = ? AND env_id = ?")
    .get(projectId_num, envId_num) as Project | undefined;
  if (!project) return NextResponse.json({ error: "Project not found." }, { status: 404 });

  const env = getDb()
    .prepare("SELECT * FROM environments WHERE id = ?")
    .get(envId_num) as Environment | undefined;
  if (!env) return NextResponse.json({ error: "Environment not found." }, { status: 404 });

  const cached = getCached(projectId_num);
  if (cached) {
    return NextResponse.json({
      resources: cached.resources,
      meta: cached.meta,
      cached: true,
    });
  }

  try {
    const json = await fetchStateFile(
      env.aws_profile,
      project.s3_bucket,
      project.s3_key,
      project.s3_region,
    );

    const { resources, meta } = parseState(json);
    setCached(projectId_num, resources, meta);

    return NextResponse.json({ resources, meta, cached: false });
  } catch (err) {
    const awsError = mapAwsError(err);
    if (awsError.hint || err instanceof Error && err.message !== awsError.error) {
      return NextResponse.json(awsError, { status: 502 });
    }
    const parseErr = parseStateError(err);
    return NextResponse.json(parseErr, { status: 502 });
  }
}
