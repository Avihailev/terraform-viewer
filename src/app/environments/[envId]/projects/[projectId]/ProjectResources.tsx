"use client";

import { useCallback, useEffect, useState } from "react";
import type { Project, TerraformResource, TerraformMeta } from "@/lib/types";
import ResourceTable from "@/components/ResourceTable";
import ErrorBanner from "@/components/ErrorBanner";
import LoadingSpinner from "@/components/LoadingSpinner";
import RefreshButton from "@/components/RefreshButton";

interface Props {
  project: Project;
  envId: number;
}

interface ResourceData {
  resources: TerraformResource[];
  meta: TerraformMeta;
  cached: boolean;
}

export default function ProjectResources({ project, envId }: Props) {
  const [data, setData] = useState<ResourceData | null>(null);
  const [loading, setLoading] = useState(true);
  const [apiError, setApiError] = useState<{ error: string; hint?: string } | null>(null);

  const loadResources = useCallback(async () => {
    setLoading(true);
    setApiError(null);
    try {
      const res = await fetch(
        `/api/environments/${envId}/projects/${project.id}/resources`,
      );
      const json = await res.json();
      if (!res.ok) {
        setApiError(json);
      } else {
        setData(json);
      }
    } catch {
      setApiError({ error: "Failed to load resources." });
    } finally {
      setLoading(false);
    }
  }, [project.id, envId]);

  useEffect(() => {
    loadResources();
  }, [loadResources]);

  return (
    <div className="space-y-4">
      {data && (
        <div className="flex items-center justify-between">
          <div className="flex flex-wrap items-center gap-4 text-xs text-gray-500">
            <span>
              <span className="font-medium text-gray-700">Terraform:</span>{" "}
              {data.meta.terraform_version}
            </span>
            <span>
              <span className="font-medium text-gray-700">Serial:</span>{" "}
              {data.meta.serial}
            </span>
            <span className="font-mono truncate max-w-[240px]" title={data.meta.lineage}>
              <span className="font-medium text-gray-700">Lineage:</span>{" "}
              {data.meta.lineage}
            </span>
            {data.cached && (
              <span className="rounded-full bg-gray-100 px-2 py-0.5 text-gray-500">
                cached
              </span>
            )}
          </div>
          <RefreshButton
            projectId={project.id}
            envId={envId}
            onRefreshed={loadResources}
          />
        </div>
      )}

      {loading && <LoadingSpinner label="Fetching state file from S3..." />}

      {apiError && !loading && <ErrorBanner {...apiError} />}

      {data && !loading && (
        <ResourceTable
          resources={data.resources}
          defaultRegion={project.s3_region ?? "us-east-1"}
        />
      )}
    </div>
  );
}
