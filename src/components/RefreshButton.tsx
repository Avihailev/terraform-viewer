"use client";

import { useState } from "react";
import { ArrowPathIcon } from "@heroicons/react/24/outline";

interface Props {
  projectId: number;
  envId: number;
  onRefreshed: () => void;
}

export default function RefreshButton({ projectId, envId, onRefreshed }: Props) {
  const [loading, setLoading] = useState(false);

  async function handleRefresh() {
    setLoading(true);
    try {
      await fetch(
        `/api/environments/${envId}/projects/${projectId}/refresh`,
        { method: "POST" },
      );
      onRefreshed();
    } finally {
      setLoading(false);
    }
  }

  return (
    <button
      onClick={handleRefresh}
      disabled={loading}
      className="inline-flex items-center gap-2 rounded-md border border-emerald-300 bg-white px-3 py-1.5 text-sm font-medium text-emerald-700 hover:bg-emerald-50 disabled:opacity-60 transition-colors"
    >
      <ArrowPathIcon className={`h-4 w-4 ${loading ? "animate-spin" : ""}`} />
      {loading ? "Refreshing..." : "Refresh"}
    </button>
  );
}
