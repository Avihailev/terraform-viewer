import Link from "next/link";
import { getDb } from "@/lib/db";
import { ServerStackIcon, FolderIcon, ChevronRightIcon } from "@heroicons/react/24/outline";
import type { Environment } from "@/lib/types";

export const dynamic = "force-dynamic";

interface EnvWithCount extends Environment {
  project_count: number;
}

export default function DashboardPage() {
  const db = getDb();

  const envs = db
    .prepare(
      `SELECT e.*, COUNT(p.id) as project_count
       FROM environments e
       LEFT JOIN projects p ON p.env_id = e.id
       GROUP BY e.id
       ORDER BY e.name`,
    )
    .all() as EnvWithCount[];

  const totalProjects = envs.reduce((acc, e) => acc + e.project_count, 0);

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-semibold text-gray-900">Dashboard</h1>
        <p className="mt-1 text-sm text-gray-500">Overview of your Terraform environments and projects.</p>
      </div>

      <div className="grid grid-cols-2 gap-4 max-w-md">
        <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
          <p className="text-xs font-medium text-gray-500 uppercase tracking-wide">Environments</p>
          <p className="mt-2 text-3xl font-bold text-emerald-600">{envs.length}</p>
        </div>
        <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
          <p className="text-xs font-medium text-gray-500 uppercase tracking-wide">Projects</p>
          <p className="mt-2 text-3xl font-bold text-emerald-600">{totalProjects}</p>
        </div>
      </div>

      <div>
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-base font-semibold text-gray-800">Environments</h2>
          <Link
            href="/environments/new"
            className="rounded-md bg-emerald-600 px-3 py-1.5 text-sm font-medium text-white hover:bg-emerald-700 transition-colors"
          >
            New Environment
          </Link>
        </div>

        {envs.length === 0 ? (
          <div className="rounded-xl border border-dashed border-gray-300 bg-white p-10 text-center">
            <ServerStackIcon className="mx-auto h-10 w-10 text-gray-300" />
            <p className="mt-3 text-sm text-gray-500">No environments yet.</p>
            <Link
              href="/environments/new"
              className="mt-3 inline-block text-sm font-medium text-emerald-600 hover:underline"
            >
              Create your first environment
            </Link>
          </div>
        ) : (
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {envs.map((env) => (
              <Link
                key={env.id}
                href={`/environments/${env.id}`}
                className="group rounded-xl border border-gray-200 bg-white p-5 shadow-sm hover:border-emerald-300 hover:shadow-md transition-all"
              >
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-3">
                    <div className="rounded-lg bg-emerald-100 p-2">
                      <ServerStackIcon className="h-5 w-5 text-emerald-700" />
                    </div>
                    <div>
                      <p className="font-semibold text-gray-900 text-sm">{env.name}</p>
                      <p className="text-xs text-gray-500 mt-0.5">{env.aws_profile}</p>
                    </div>
                  </div>
                  <ChevronRightIcon className="h-4 w-4 text-gray-300 group-hover:text-emerald-500 transition-colors mt-1" />
                </div>
                <div className="mt-4 flex items-center gap-1.5 text-xs text-gray-500">
                  <FolderIcon className="h-3.5 w-3.5" />
                  {env.project_count} project{env.project_count !== 1 ? "s" : ""}
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
