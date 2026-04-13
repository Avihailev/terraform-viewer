import Link from "next/link";
import { getDb } from "@/lib/db";
import { PlusIcon, ServerStackIcon } from "@heroicons/react/24/outline";
import EnvironmentsTable from "./EnvironmentsTable";
import type { Environment } from "@/lib/types";

export const dynamic = "force-dynamic";

interface EnvWithCount extends Environment {
  project_count: number;
}

export default function EnvironmentsPage() {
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

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold text-gray-900">Environments</h1>
          <p className="mt-1 text-sm text-gray-500">
            Each environment maps to an AWS profile and can contain multiple projects.
          </p>
        </div>
        <Link
          href="/environments/new"
          className="inline-flex items-center gap-2 rounded-md bg-emerald-600 px-4 py-2 text-sm font-medium text-white hover:bg-emerald-700 transition-colors"
        >
          <PlusIcon className="h-4 w-4" />
          New Environment
        </Link>
      </div>

      {envs.length === 0 ? (
        <div className="rounded-xl border border-dashed border-gray-300 bg-white p-12 text-center">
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
        <EnvironmentsTable envs={envs} />
      )}
    </div>
  );
}
