"use client";

import { useState, useMemo } from "react";
import Link from "next/link";
import {
  FolderIcon,
  PencilIcon,
  TrashIcon,
  CubeIcon,
} from "@heroicons/react/24/outline";
import type { Environment, Project, TerraformResource } from "@/lib/types";
import ResourceTable from "@/components/ResourceTable";
import ErrorBanner from "@/components/ErrorBanner";
import LoadingSpinner from "@/components/LoadingSpinner";

interface Props {
  env: Environment;
  projects: Project[];
  initialTab: string;
}

export default function EnvTabs({ env, projects, initialTab }: Props) {
  const [activeTab, setActiveTab] = useState<"projects" | "resources">(
    initialTab === "resources" ? "resources" : "projects",
  );

  return (
    <div>
      <div className="border-b border-gray-200 flex gap-0">
        {(["projects", "resources"] as const).map((tab) => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            className={`px-4 py-2.5 text-sm font-medium border-b-2 transition-colors capitalize ${
              activeTab === tab
                ? "border-emerald-600 text-emerald-700"
                : "border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300"
            }`}
          >
            {tab === "projects" ? "Projects" : "All Resources"}
          </button>
        ))}
      </div>

      <div className="mt-5">
        {activeTab === "projects" && <ProjectsTab env={env} projects={projects} />}
        {activeTab === "resources" && <AllResourcesTab env={env} />}
      </div>
    </div>
  );
}

// ── Sortable Projects Table ─────────────────────────────────────────────────

type ProjectSortKey = "name" | "s3_bucket" | "s3_key" | "s3_region";
type SortDir = "asc" | "desc";

function SortIcon({ active, dir }: { active: boolean; dir: SortDir }) {
  if (!active) return <span className="ml-1 opacity-40">↕</span>;
  return <span className="ml-1">{dir === "asc" ? "↑" : "↓"}</span>;
}

function ProjectsTab({ env, projects }: { env: Environment; projects: Project[] }) {
  const [deleting, setDeleting] = useState<number | null>(null);
  const [sortKey, setSortKey] = useState<ProjectSortKey>("name");
  const [sortDir, setSortDir] = useState<SortDir>("asc");

  function handleSort(key: ProjectSortKey) {
    if (sortKey === key) {
      setSortDir((d) => (d === "asc" ? "desc" : "asc"));
    } else {
      setSortKey(key);
      setSortDir("asc");
    }
  }

  const sorted = useMemo(() => {
    return [...projects].sort((a, b) => {
      const av = (a[sortKey] ?? "").localeCompare(b[sortKey] ?? "", undefined, {
        sensitivity: "base",
      });
      return sortDir === "asc" ? av : -av;
    });
  }, [projects, sortKey, sortDir]);

  async function handleDelete(project: Project) {
    if (!confirm(`Delete project "${project.name}"?`)) return;
    setDeleting(project.id);
    await fetch(`/api/environments/${env.id}/projects/${project.id}`, { method: "DELETE" });
    window.location.reload();
  }

  function Th({ label, colKey }: { label: string; colKey: ProjectSortKey }) {
    const active = sortKey === colKey;
    return (
      <th
        onClick={() => handleSort(colKey)}
        className="px-5 py-3 text-left font-semibold cursor-pointer select-none whitespace-nowrap hover:bg-emerald-700 transition-colors"
      >
        {label}
        <SortIcon active={active} dir={sortDir} />
      </th>
    );
  }

  if (projects.length === 0) {
    return (
      <div className="rounded-xl border border-dashed border-gray-300 bg-white p-10 text-center">
        <FolderIcon className="mx-auto h-10 w-10 text-gray-300" />
        <p className="mt-3 text-sm text-gray-500">No projects in this environment yet.</p>
        <Link
          href={`/environments/${env.id}/projects/new`}
          className="mt-3 inline-block text-sm font-medium text-emerald-600 hover:underline"
        >
          Add a project
        </Link>
      </div>
    );
  }

  return (
    <div className="rounded-xl border border-gray-200 bg-white shadow-sm overflow-hidden">
      <table className="min-w-full divide-y divide-gray-100 text-sm">
        <thead className="bg-emerald-600 text-white">
          <tr>
            <Th label="Name" colKey="name" />
            <Th label="S3 Bucket" colKey="s3_bucket" />
            <Th label="S3 Key" colKey="s3_key" />
            <Th label="Region" colKey="s3_region" />
            <th className="px-5 py-3 text-right font-semibold">Actions</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-gray-100">
          {sorted.map((project) => (
            <tr
              key={project.id}
              className="even:bg-emerald-50/50 hover:bg-emerald-50 transition-colors"
            >
              <td className="px-5 py-3">
                <Link
                  href={`/environments/${env.id}/projects/${project.id}`}
                  className="font-medium text-emerald-700 hover:text-emerald-900 hover:underline"
                >
                  {project.name}
                </Link>
              </td>
              <td className="px-5 py-3 font-mono text-xs text-gray-600">{project.s3_bucket}</td>
              <td className="px-5 py-3 font-mono text-xs text-gray-600 max-w-[200px] truncate">
                {project.s3_key}
              </td>
              <td className="px-5 py-3 text-xs text-gray-500">
                {project.s3_region ?? <span className="text-gray-300">auto</span>}
              </td>
              <td className="px-5 py-3">
                <div className="flex items-center justify-end gap-2">
                  <Link
                    href={`/environments/${env.id}/projects/${project.id}/edit`}
                    className="inline-flex items-center gap-1 rounded-md border border-gray-200 bg-white px-2.5 py-1.5 text-xs font-medium text-gray-600 hover:bg-gray-50 transition-colors"
                  >
                    <PencilIcon className="h-3.5 w-3.5" />
                    Edit
                  </Link>
                  <button
                    onClick={() => handleDelete(project)}
                    disabled={deleting === project.id}
                    className="inline-flex items-center gap-1 rounded-md border border-red-200 bg-white px-2.5 py-1.5 text-xs font-medium text-red-600 hover:bg-red-50 disabled:opacity-60 transition-colors"
                  >
                    <TrashIcon className="h-3.5 w-3.5" />
                    {deleting === project.id ? "Deleting..." : "Delete"}
                  </button>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

// ── Aggregated Resources Tab ────────────────────────────────────────────────

interface AggregatedResult {
  resources: TerraformResource[];
  errors: { projectName: string; error: string; hint?: string }[];
}

function AllResourcesTab({ env }: { env: Environment }) {
  const [data, setData] = useState<AggregatedResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [fetched, setFetched] = useState(false);

  async function load() {
    setLoading(true);
    try {
      const res = await fetch(`/api/environments/${env.id}/resources`);
      const json = await res.json();
      setData(json);
      setFetched(true);
    } finally {
      setLoading(false);
    }
  }

  if (!fetched) {
    return (
      <div className="flex flex-col items-center gap-4 py-12">
        {loading ? (
          <LoadingSpinner label="Fetching resources from all projects..." />
        ) : (
          <>
            <CubeIcon className="h-10 w-10 text-gray-300" />
            <p className="text-sm text-gray-500">
              Load all resources across every project in this environment.
            </p>
            <button
              onClick={load}
              className="rounded-md bg-emerald-600 px-4 py-2 text-sm font-medium text-white hover:bg-emerald-700 transition-colors"
            >
              Load Resources
            </button>
          </>
        )}
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <p className="text-sm text-gray-500">
          {data?.resources.length ?? 0} total resources across all projects.
        </p>
        <button
          onClick={load}
          disabled={loading}
          className="inline-flex items-center gap-2 rounded-md border border-emerald-300 bg-white px-3 py-1.5 text-sm font-medium text-emerald-700 hover:bg-emerald-50 disabled:opacity-60 transition-colors"
        >
          {loading ? "Refreshing..." : "Refresh All"}
        </button>
      </div>

      {data?.errors && data.errors.length > 0 && (
        <div className="space-y-2">
          {data.errors.map((e, i) => (
            <ErrorBanner key={i} error={`${e.projectName}: ${e.error}`} hint={e.hint} />
          ))}
        </div>
      )}

      {loading ? (
        <LoadingSpinner label="Refreshing resources..." />
      ) : (
        <ResourceTable resources={data?.resources ?? []} showProject />
      )}
    </div>
  );
}
