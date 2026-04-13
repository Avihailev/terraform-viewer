"use client";

import { useState, useMemo, useRef, useCallback } from "react";
import Image from "next/image";
import type { TerraformResource } from "@/lib/types";
import { getAwsConsoleUrl } from "@/lib/awsConsoleUrl";
import { MagnifyingGlassIcon, EyeSlashIcon, EyeIcon } from "@heroicons/react/24/outline";

interface Props {
  resources: TerraformResource[];
  showProject?: boolean;
  defaultRegion?: string;
}

type SortKey = "type" | "name" | "module" | "mode" | "id" | "arn" | "region" | "project";
type SortDir = "asc" | "desc";
type ColKey = "type" | "name" | "module" | "mode" | "id" | "arn" | "region" | "project" | "link";

interface ColDef {
  col: ColKey;
  label: string;
  sortKey?: SortKey;
}

const ALL_COLS: ColDef[] = [
  { col: "type",    label: "Type",          sortKey: "type" },
  { col: "name",    label: "Name",          sortKey: "name" },
  { col: "module",  label: "Module",        sortKey: "module" },
  { col: "mode",    label: "Mode",          sortKey: "mode" },
  { col: "id",      label: "ID",            sortKey: "id" },
  { col: "arn",     label: "ARN",           sortKey: "arn" },
  { col: "region",  label: "Region",        sortKey: "region" },
  { col: "project", label: "Project",       sortKey: "project" },
  { col: "link",    label: "External Link" },
];

const DEFAULT_WIDTHS: Record<ColKey, number> = {
  type:    190,
  name:    160,
  module:  140,
  mode:     90,
  id:      200,
  arn:     290,
  region:  110,
  project: 130,
  link:     100,
};

const MODE_ORDER: Record<string, number> = { managed: 0, data: 1 };

function getSortValue(r: TerraformResource, key: SortKey): string {
  switch (key) {
    case "type":    return r.type ?? "";
    case "name":    return r.name ?? "";
    case "module":  return r.module ?? "";
    case "mode":    return String(MODE_ORDER[r.mode] ?? 9);
    case "id":      return r.id ?? "";
    case "arn":     return r.arn ?? "";
    case "region":  return r.region ?? "";
    case "project": return r.projectName ?? "";
  }
}

export default function ResourceTable({
  resources,
  showProject = false,
  defaultRegion = "us-east-1",
}: Props) {
  const [filter, setFilter]       = useState("");
  const [hideData, setHideData]   = useState(false);
  const [sortKey, setSortKey]     = useState<SortKey>("mode");
  const [sortDir, setSortDir]     = useState<SortDir>("asc");
  const [colWidths, setColWidths] = useState<Record<ColKey, number>>(DEFAULT_WIDTHS);

  // Keep a ref so the stable startResize callback can read current widths
  const colWidthsRef = useRef(colWidths);
  colWidthsRef.current = colWidths;

  const resizing = useRef<{ col: ColKey; startX: number; startW: number } | null>(null);

  // Stable identity — no deps needed because we read from refs
  const startResize = useCallback((col: ColKey, e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    resizing.current = { col, startX: e.clientX, startW: colWidthsRef.current[col] };
    document.body.style.userSelect = "none";
    document.body.style.cursor = "col-resize";

    const onMove = (ev: MouseEvent) => {
      const r = resizing.current;
      if (!r) return;
      const next = Math.max(50, r.startW + ev.clientX - r.startX);
      setColWidths((w) => ({ ...w, [r.col]: next }));
    };

    const onUp = () => {
      resizing.current = null;
      document.body.style.userSelect = "";
      document.body.style.cursor = "";
      document.removeEventListener("mousemove", onMove);
      document.removeEventListener("mouseup", onUp);
    };

    document.addEventListener("mousemove", onMove);
    document.addEventListener("mouseup", onUp);
  }, []); // stable — reads colWidths from ref

  function handleSort(key: SortKey) {
    if (sortKey === key) {
      setSortDir((d) => (d === "asc" ? "desc" : "asc"));
    } else {
      setSortKey(key);
      setSortDir("asc");
    }
  }

  const sorted = useMemo(() => {
    let result = hideData ? resources.filter((r) => r.mode !== "data") : [...resources];

    if (filter.trim()) {
      const q = filter.toLowerCase();
      result = result.filter(
        (r) =>
          r.type.toLowerCase().includes(q) ||
          r.name.toLowerCase().includes(q) ||
          (r.module ?? "").toLowerCase().includes(q) ||
          (r.id ?? "").toLowerCase().includes(q) ||
          (r.projectName ?? "").toLowerCase().includes(q),
      );
    }

    return result.sort((a, b) => {
      if (sortKey === "mode") {
        const diff = (MODE_ORDER[a.mode] ?? 9) - (MODE_ORDER[b.mode] ?? 9);
        return sortDir === "asc" ? diff : -diff;
      }
      const cmp = getSortValue(a, sortKey).localeCompare(
        getSortValue(b, sortKey),
        undefined,
        { sensitivity: "base" },
      );
      return sortDir === "asc" ? cmp : -cmp;
    });
  }, [resources, filter, hideData, sortKey, sortDir]);

  const dataCount = resources.filter((r) => r.mode === "data").length;

  const visibleCols = ALL_COLS.filter(
    ({ col }) => col !== "project" || showProject,
  );
  const totalWidth = visibleCols.reduce((s, { col }) => s + colWidths[col], 0);

  return (
    <div className="space-y-3">
      {/* Toolbar */}
      <div className="flex items-center gap-3 flex-wrap">
        <div className="relative max-w-sm flex-1 min-w-0">
          <MagnifyingGlassIcon className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
          <input
            type="text"
            placeholder="Filter by type, name, module, id..."
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
            className="w-full rounded-md border border-gray-200 bg-white pl-9 pr-3 py-2 text-sm text-gray-700 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-emerald-400"
          />
        </div>

        {dataCount > 0 && (
          <button
            onClick={() => setHideData((v) => !v)}
            className="inline-flex items-center gap-2 rounded-md border border-gray-200 bg-white px-3 py-2 text-sm font-medium text-gray-600 hover:bg-gray-50 transition-colors whitespace-nowrap"
          >
            {hideData ? (
              <><EyeIcon className="h-4 w-4" />Show data sources ({dataCount})</>
            ) : (
              <><EyeSlashIcon className="h-4 w-4" />Hide data sources ({dataCount})</>
            )}
          </button>
        )}
      </div>

      {/* Table */}
      <div className="overflow-x-auto rounded-lg border border-gray-200 shadow-sm">
        <table
          className="text-sm table-fixed border-collapse"
          style={{ width: Math.max(totalWidth, 0), minWidth: "100%" }}
        >
          <colgroup>
            {visibleCols.map(({ col }) => (
              <col key={col} style={{ width: colWidths[col] }} />
            ))}
          </colgroup>

          <thead className="bg-emerald-600 text-white">
            <tr>
              {visibleCols.map(({ col, label, sortKey: sk }) => {
                const isActive = sk !== undefined && sortKey === sk;
                return (
                  <th
                    key={col}
                    style={{ width: colWidths[col] }}
                    onClick={sk ? () => handleSort(sk) : undefined}
                    className={`relative px-4 py-3 text-left font-semibold select-none ${
                      sk ? "cursor-pointer hover:bg-emerald-700" : ""
                    }`}
                  >
                    {/* Label */}
                    <span className="block overflow-hidden text-ellipsis whitespace-nowrap pr-3">
                      {label}
                      {isActive && (
                        <span className="ml-1 text-emerald-200">
                          {sortDir === "asc" ? "↑" : "↓"}
                        </span>
                      )}
                      {!isActive && sk && (
                        <span className="ml-1 opacity-30">↕</span>
                      )}
                    </span>

                    {/* Resize handle — positioned at far right, stops sort click from firing */}
                    <div
                      onMouseDown={(e) => startResize(col, e)}
                      className="absolute right-0 top-0 h-full w-2 cursor-col-resize z-10 group"
                      title="Drag to resize"
                    >
                      <div className="absolute right-0 top-0 h-full w-px bg-white/20 group-hover:bg-white/60 transition-colors" />
                    </div>
                  </th>
                );
              })}
            </tr>
          </thead>

          <tbody className="divide-y divide-gray-100 bg-white">
            {sorted.length === 0 ? (
              <tr>
                <td
                  colSpan={visibleCols.length}
                  className="px-4 py-8 text-center text-gray-400"
                >
                  {filter || hideData
                    ? "No resources match your current filter."
                    : "No resources found."}
                </td>
              </tr>
            ) : (
              sorted.map((r, i) => {
                const consoleUrl = getAwsConsoleUrl(r, defaultRegion);
                return (
                  <tr
                    key={i}
                    className="even:bg-emerald-50/50 hover:bg-emerald-50 transition-colors"
                  >
                    <td className="px-4 py-2.5 overflow-hidden">
                      <span className="block font-mono text-xs text-gray-800 truncate" title={r.type}>
                        {r.type}
                      </span>
                    </td>
                    <td className="px-4 py-2.5 overflow-hidden">
                      <span className="block font-mono text-xs text-gray-700 truncate" title={r.name}>
                        {r.name}
                        {r.instanceKey !== null && (
                          <span className="ml-1 text-gray-400">[{String(r.instanceKey)}]</span>
                        )}
                      </span>
                    </td>
                    <td className="px-4 py-2.5 overflow-hidden">
                      <span className="block font-mono text-xs text-gray-500 truncate" title={r.module ?? ""}>
                        {r.module ?? <span className="text-gray-300">root</span>}
                      </span>
                    </td>
                    <td className="px-4 py-2.5 overflow-hidden">
                      <span
                        className={`inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium ${
                          r.mode === "data"
                            ? "bg-gray-100 text-gray-600"
                            : "bg-emerald-100 text-emerald-800"
                        }`}
                      >
                        {r.mode}
                      </span>
                    </td>
                    <td className="px-4 py-2.5 overflow-hidden">
                      <span className="block font-mono text-xs text-gray-600 truncate" title={r.id ?? ""}>
                        {r.id ?? <span className="text-gray-300">—</span>}
                      </span>
                    </td>
                    <td className="px-4 py-2.5 overflow-hidden">
                      <span className="block font-mono text-xs text-gray-600 truncate" title={r.arn ?? ""}>
                        {r.arn ?? <span className="text-gray-300">—</span>}
                      </span>
                    </td>
                    <td className="px-4 py-2.5 overflow-hidden">
                      <span className="block font-mono text-xs text-gray-600 truncate">
                        {r.region ?? <span className="text-gray-300">—</span>}
                      </span>
                    </td>
                    {showProject && (
                      <td className="px-4 py-2.5 overflow-hidden">
                        <span className="block text-xs text-gray-600 truncate">
                          {r.projectName ?? "—"}
                        </span>
                      </td>
                    )}
                    <td className="px-4 py-2.5 overflow-hidden">
                      {consoleUrl ? (
                        <a
                          href={consoleUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          title="Open in AWS Console"
                          className="inline-flex items-center gap-1.5 rounded-md border border-gray-200 bg-white px-2 py-1 hover:bg-amber-50 hover:border-amber-300 transition-colors"
                        >
                          <Image src="/icons/aws.svg" alt="AWS" width={28} height={16} className="shrink-0" />
                          <Image src="/icons/external-link.svg" alt="" width={12} height={12} className="shrink-0 opacity-50" />
                        </a>
                      ) : (
                        <span className="text-gray-300 text-xs">—</span>
                      )}
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      <p className="text-xs text-gray-400">
        {sorted.length} of {resources.length} resource{resources.length !== 1 ? "s" : ""}
        {hideData && dataCount > 0 &&
          ` (${dataCount} data source${dataCount !== 1 ? "s" : ""} hidden)`}
      </p>
    </div>
  );
}
