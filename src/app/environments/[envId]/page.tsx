import { notFound } from "next/navigation";
import Link from "next/link";
import {
  ChevronRightIcon,
  PlusIcon,
  PencilIcon,
} from "@heroicons/react/24/outline";
import { getDb } from "@/lib/db";
import type { Environment, Project } from "@/lib/types";
import EnvTabs from "./EnvTabs";

export const dynamic = "force-dynamic";

export default async function EnvironmentDetailPage({
  params,
  searchParams,
}: {
  params: Promise<{ envId: string }>;
  searchParams: Promise<{ tab?: string }>;
}) {
  const { envId } = await params;
  const { tab } = await searchParams;
  const id = parseInt(envId, 10);

  const env = getDb()
    .prepare("SELECT * FROM environments WHERE id = ?")
    .get(id) as Environment | undefined;
  if (!env) notFound();

  const projects = getDb()
    .prepare("SELECT * FROM projects WHERE env_id = ? ORDER BY name")
    .all(id) as Project[];

  return (
    <div className="space-y-6">
      <nav className="flex items-center gap-1.5 text-sm text-gray-500">
        <Link href="/environments" className="hover:text-emerald-600 transition-colors">
          Environments
        </Link>
        <ChevronRightIcon className="h-4 w-4" />
        <span className="text-gray-800 font-medium">{env.name}</span>
      </nav>

      <div className="flex items-start justify-between">
        <div>
          <h1 className="text-2xl font-semibold text-gray-900">{env.name}</h1>
          <div className="mt-1 flex items-center gap-2">
            <span className="inline-flex items-center rounded-full bg-emerald-100 px-2.5 py-0.5 text-xs font-medium text-emerald-800">
              {env.aws_profile}
            </span>
            <span className="text-xs text-gray-400">
              {projects.length} project{projects.length !== 1 ? "s" : ""}
            </span>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <Link
            href={`/environments/${env.id}/edit`}
            className="inline-flex items-center gap-1.5 rounded-md border border-gray-200 bg-white px-3 py-1.5 text-sm font-medium text-gray-600 hover:bg-gray-50 transition-colors"
          >
            <PencilIcon className="h-4 w-4" />
            Edit
          </Link>
          <Link
            href={`/environments/${env.id}/projects/new`}
            className="inline-flex items-center gap-1.5 rounded-md bg-emerald-600 px-3 py-1.5 text-sm font-medium text-white hover:bg-emerald-700 transition-colors"
          >
            <PlusIcon className="h-4 w-4" />
            Add Project
          </Link>
        </div>
      </div>

      <EnvTabs env={env} projects={projects} initialTab={tab ?? "projects"} />
    </div>
  );
}
