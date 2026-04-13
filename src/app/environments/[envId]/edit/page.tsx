import { notFound } from "next/navigation";
import Link from "next/link";
import { ChevronRightIcon } from "@heroicons/react/24/outline";
import { getDb } from "@/lib/db";
import EnvForm from "@/components/EnvForm";
import type { Environment } from "@/lib/types";

export const dynamic = "force-dynamic";

export default async function EditEnvironmentPage({
  params,
}: {
  params: Promise<{ envId: string }>;
}) {
  const { envId } = await params;
  const env = getDb()
    .prepare("SELECT * FROM environments WHERE id = ?")
    .get(parseInt(envId, 10)) as Environment | undefined;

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
        <span className="text-gray-800 font-medium">Edit</span>
      </nav>

      <h1 className="text-2xl font-semibold text-gray-900">Edit Environment</h1>

      <div className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
        <EnvForm existing={env} />
      </div>
    </div>
  );
}
