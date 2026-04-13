import Link from "next/link";
import { ChevronRightIcon } from "@heroicons/react/24/outline";
import EnvForm from "@/components/EnvForm";

export default function NewEnvironmentPage() {
  return (
    <div className="space-y-6">
      <nav className="flex items-center gap-1.5 text-sm text-gray-500">
        <Link href="/environments" className="hover:text-emerald-600 transition-colors">
          Environments
        </Link>
        <ChevronRightIcon className="h-4 w-4" />
        <span className="text-gray-800 font-medium">New Environment</span>
      </nav>

      <div>
        <h1 className="text-2xl font-semibold text-gray-900">New Environment</h1>
        <p className="mt-1 text-sm text-gray-500">
          An environment groups related Terraform projects under a single AWS profile.
        </p>
      </div>

      <div className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
        <EnvForm />
      </div>
    </div>
  );
}
