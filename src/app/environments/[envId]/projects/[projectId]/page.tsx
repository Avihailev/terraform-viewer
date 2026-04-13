import { notFound } from "next/navigation";
import Link from "next/link";
import { ChevronRightIcon, PencilIcon } from "@heroicons/react/24/outline";
import { getDb } from "@/lib/db";
import type { Environment, Project } from "@/lib/types";
import ProjectResources from "./ProjectResources";

export const dynamic = "force-dynamic";

export default async function ProjectDetailPage({
  params,
}: {
  params: Promise<{ envId: string; projectId: string }>;
}) {
  const { envId, projectId } = await params;
  const envId_num = parseInt(envId, 10);
  const projectId_num = parseInt(projectId, 10);

  const env = getDb()
    .prepare("SELECT * FROM environments WHERE id = ?")
    .get(envId_num) as Environment | undefined;
  if (!env) notFound();

  const project = getDb()
    .prepare("SELECT * FROM projects WHERE id = ? AND env_id = ?")
    .get(projectId_num, envId_num) as Project | undefined;
  if (!project) notFound();

  return (
    <div className="space-y-6">
      <nav className="flex items-center gap-1.5 text-sm text-gray-500">
        <Link href="/environments" className="hover:text-emerald-600 transition-colors">
          Environments
        </Link>
        <ChevronRightIcon className="h-4 w-4" />
        <Link href={`/environments/${env.id}`} className="hover:text-emerald-600 transition-colors">
          {env.name}
        </Link>
        <ChevronRightIcon className="h-4 w-4" />
        <span className="text-gray-800 font-medium">{project.name}</span>
      </nav>

      <div className="flex items-start justify-between">
        <div>
          <h1 className="text-2xl font-semibold text-gray-900">{project.name}</h1>
          <div className="mt-2 flex flex-wrap items-center gap-3 text-xs text-gray-500">
            <span className="font-mono">
              s3://{project.s3_bucket}/{project.s3_key}
            </span>
            {project.s3_region && (
              <span className="rounded-full bg-gray-100 px-2 py-0.5 text-gray-600">
                {project.s3_region}
              </span>
            )}
            <span className="rounded-full bg-emerald-100 px-2 py-0.5 text-emerald-800">
              {env.aws_profile}
            </span>
          </div>
        </div>
        <Link
          href={`/environments/${env.id}/projects/${project.id}/edit`}
          className="inline-flex items-center gap-1.5 rounded-md border border-gray-200 bg-white px-3 py-1.5 text-sm font-medium text-gray-600 hover:bg-gray-50 transition-colors"
        >
          <PencilIcon className="h-4 w-4" />
          Edit
        </Link>
      </div>

      <ProjectResources project={project} envId={envId_num} />
    </div>
  );
}
