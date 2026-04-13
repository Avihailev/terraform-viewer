"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { TrashIcon } from "@heroicons/react/24/outline";

interface Props {
  envId: number;
  envName: string;
}

export default function DeleteButton({ envId, envName }: Props) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  async function handleDelete() {
    if (!confirm(`Delete environment "${envName}" and all its projects?`)) return;
    setLoading(true);
    await fetch(`/api/environments/${envId}`, { method: "DELETE" });
    router.refresh();
  }

  return (
    <button
      onClick={handleDelete}
      disabled={loading}
      className="inline-flex items-center gap-1 rounded-md border border-red-200 bg-white px-2.5 py-1.5 text-xs font-medium text-red-600 hover:bg-red-50 disabled:opacity-60 transition-colors"
    >
      <TrashIcon className="h-3.5 w-3.5" />
      {loading ? "Deleting..." : "Delete"}
    </button>
  );
}
