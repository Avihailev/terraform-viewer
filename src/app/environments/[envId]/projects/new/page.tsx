import { notFound } from "next/navigation";
import Link from "next/link";
import { ChevronRightIcon } from "@heroicons/react/24/outline";
import { getDb } from "@/lib/db";
import ProjectForm from "@/components/ProjectForm";
import type { Environment } from "@/lib/types";

export const dynamic = "force-dynamic";

export default async function NewProjectPage({
  params,
}: {
  params: Promise<{ envId: string }>;
}) {
  const { envId } = await params;
  const id = parseInt(envId, 10);

  const env = getDb()
    .prepare("SELECT * FROM environments WHERE id = ?")
    .get(id) as Environment | undefined;
  if (!env) notFound();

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
        <span className="text-gray-800 font-medium">New Project</span>
      </nav>

      <div>
        <h1 className="text-2xl font-semibold text-gray-900">New Project</h1>
        <p className="mt-1 text-sm text-gray-500">
          Add a Terraform state file from S3 to the{" "}
          <span className="font-medium text-emerald-700">{env.name}</span> environment.
        </p>
      </div>

      <div className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
        <ProjectForm envId={id} />
      </div>
    </div>
  );
}
