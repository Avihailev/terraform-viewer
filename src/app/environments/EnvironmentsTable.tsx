"use client";

import { useState, useMemo } from "react";
import Link from "next/link";
import { PencilIcon } from "@heroicons/react/24/outline";
import DeleteButton from "./DeleteButton";
import type { Environment } from "@/lib/types";

interface EnvRow extends Environment {
  project_count: number;
}

interface Props {
  envs: EnvRow[];
}

type SortKey = "name" | "aws_profile" | "project_count";
type SortDir = "asc" | "desc";

function SortIcon({ active, dir }: { active: boolean; dir: SortDir }) {
  if (!active) return <span className="ml-1 opacity-40">↕</span>;
  return <span className="ml-1">{dir === "asc" ? "↑" : "↓"}</span>;
}

export default function EnvironmentsTable({ envs }: Props) {
  const [sortKey, setSortKey] = useState<SortKey>("name");
  const [sortDir, setSortDir] = useState<SortDir>("asc");

  function handleSort(key: SortKey) {
    if (sortKey === key) {
      setSortDir((d) => (d === "asc" ? "desc" : "asc"));
    } else {
      setSortKey(key);
      setSortDir("asc");
    }
  }

  const sorted = useMemo(() => {
    return [...envs].sort((a, b) => {
      let cmp: number;
      if (sortKey === "project_count") {
        cmp = a.project_count - b.project_count;
      } else {
        cmp = (a[sortKey] ?? "").localeCompare(b[sortKey] ?? "", undefined, {
          sensitivity: "base",
        });
      }
      return sortDir === "asc" ? cmp : -cmp;
    });
  }, [envs, sortKey, sortDir]);

  function Th({ label, colKey }: { label: string; colKey: SortKey }) {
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

  return (
    <div className="rounded-xl border border-gray-200 bg-white shadow-sm overflow-hidden">
      <table className="min-w-full divide-y divide-gray-100 text-sm">
        <thead className="bg-emerald-600 text-white">
          <tr>
            <Th label="Name" colKey="name" />
            <Th label="AWS Profile" colKey="aws_profile" />
            <Th label="Projects" colKey="project_count" />
            <th className="px-5 py-3 text-right font-semibold">Actions</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-gray-100">
          {sorted.map((env) => (
            <tr
              key={env.id}
              className="even:bg-emerald-50/50 hover:bg-emerald-50 transition-colors"
            >
              <td className="px-5 py-3">
                <Link
                  href={`/environments/${env.id}`}
                  className="font-medium text-emerald-700 hover:text-emerald-900 hover:underline"
                >
                  {env.name}
                </Link>
              </td>
              <td className="px-5 py-3">
                <span className="inline-flex items-center rounded-full bg-emerald-100 px-2.5 py-0.5 text-xs font-medium text-emerald-800">
                  {env.aws_profile}
                </span>
              </td>
              <td className="px-5 py-3 text-gray-600">{env.project_count}</td>
              <td className="px-5 py-3">
                <div className="flex items-center justify-end gap-2">
                  <Link
                    href={`/environments/${env.id}/edit`}
                    className="inline-flex items-center gap-1 rounded-md border border-gray-200 bg-white px-2.5 py-1.5 text-xs font-medium text-gray-600 hover:bg-gray-50 transition-colors"
                  >
                    <PencilIcon className="h-3.5 w-3.5" />
                    Edit
                  </Link>
                  <DeleteButton envId={env.id} envName={env.name} />
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
