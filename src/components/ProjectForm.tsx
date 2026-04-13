"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import ErrorBanner from "./ErrorBanner";
import type { Project } from "@/lib/types";

interface Props {
  envId: number;
  existing?: Project;
}

const AWS_REGIONS: { id: string; name: string }[] = [
  { id: "us-east-1",      name: "US East (N. Virginia)" },
  { id: "us-east-2",      name: "US East (Ohio)" },
  { id: "us-west-1",      name: "US West (N. California)" },
  { id: "us-west-2",      name: "US West (Oregon)" },
  { id: "af-south-1",     name: "Africa (Cape Town)" },
  { id: "ap-east-1",      name: "Asia Pacific (Hong Kong)" },
  { id: "ap-south-1",     name: "Asia Pacific (Mumbai)" },
  { id: "ap-south-2",     name: "Asia Pacific (Hyderabad)" },
  { id: "ap-northeast-1", name: "Asia Pacific (Tokyo)" },
  { id: "ap-northeast-2", name: "Asia Pacific (Seoul)" },
  { id: "ap-northeast-3", name: "Asia Pacific (Osaka)" },
  { id: "ap-southeast-1", name: "Asia Pacific (Singapore)" },
  { id: "ap-southeast-2", name: "Asia Pacific (Sydney)" },
  { id: "ap-southeast-3", name: "Asia Pacific (Jakarta)" },
  { id: "ap-southeast-4", name: "Asia Pacific (Melbourne)" },
  { id: "ca-central-1",   name: "Canada (Central)" },
  { id: "ca-west-1",      name: "Canada West (Calgary)" },
  { id: "eu-central-1",   name: "Europe (Frankfurt)" },
  { id: "eu-central-2",   name: "Europe (Zurich)" },
  { id: "eu-west-1",      name: "Europe (Ireland)" },
  { id: "eu-west-2",      name: "Europe (London)" },
  { id: "eu-west-3",      name: "Europe (Paris)" },
  { id: "eu-north-1",     name: "Europe (Stockholm)" },
  { id: "eu-south-1",     name: "Europe (Milan)" },
  { id: "eu-south-2",     name: "Europe (Spain)" },
  { id: "il-central-1",   name: "Israel (Tel Aviv)" },
  { id: "me-south-1",     name: "Middle East (Bahrain)" },
  { id: "me-central-1",   name: "Middle East (UAE)" },
  { id: "sa-east-1",      name: "South America (São Paulo)" },
  { id: "us-gov-east-1",  name: "AWS GovCloud (US-East)" },
  { id: "us-gov-west-1",  name: "AWS GovCloud (US-West)" },
];

export default function ProjectForm({ envId, existing }: Props) {
  const router = useRouter();
  const [name, setName] = useState(existing?.name ?? "");
  const [bucket, setBucket] = useState(existing?.s3_bucket ?? "");
  const [key, setKey] = useState(existing?.s3_key ?? "");
  const [region, setRegion] = useState(existing?.s3_region ?? "");
  const [submitting, setSubmitting] = useState(false);
  const [apiError, setApiError] = useState<{ error: string; hint?: string } | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    setApiError(null);

    const url = existing
      ? `/api/environments/${envId}/projects/${existing.id}`
      : `/api/environments/${envId}/projects`;
    const method = existing ? "PUT" : "POST";

    const res = await fetch(url, {
      method,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: name.trim(),
        s3_bucket: bucket.trim(),
        s3_key: key.trim(),
        s3_region: region || undefined,
      }),
    });

    setSubmitting(false);

    if (!res.ok) {
      const data = await res.json();
      setApiError(data);
      return;
    }

    router.push(`/environments/${envId}`);
    router.refresh();
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-5 max-w-md">
      {apiError && <ErrorBanner {...apiError} />}

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">Name</label>
        <input
          type="text"
          required
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="networking"
          className="w-full rounded-md border border-gray-200 bg-white px-3 py-2 text-sm text-gray-800 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-emerald-400"
        />
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">S3 Bucket</label>
        <input
          type="text"
          required
          value={bucket}
          onChange={(e) => setBucket(e.target.value)}
          placeholder="my-terraform-state-bucket"
          className="w-full rounded-md border border-gray-200 bg-white px-3 py-2 text-sm text-gray-800 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-emerald-400"
        />
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">S3 Key</label>
        <input
          type="text"
          required
          value={key}
          onChange={(e) => setKey(e.target.value)}
          placeholder="path/to/terraform.tfstate"
          className="w-full rounded-md border border-gray-200 bg-white px-3 py-2 text-sm text-gray-800 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-emerald-400"
        />
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          Region <span className="text-gray-400 font-normal">(optional)</span>
        </label>
        <select
          value={region}
          onChange={(e) => setRegion(e.target.value)}
          className="w-full rounded-md border border-gray-200 bg-white px-3 py-2 text-sm text-gray-800 focus:outline-none focus:ring-2 focus:ring-emerald-400"
        >
          <option value="">Auto-detect from profile</option>
          {AWS_REGIONS.map((r) => (
            <option key={r.id} value={r.id}>
              {r.name} ({r.id})
            </option>
          ))}
        </select>
        <p className="mt-1 text-xs text-gray-500">
          Leave blank to use the region from the AWS profile, or{" "}
          <code className="bg-gray-100 px-1 rounded">us-east-1</code> as fallback.
        </p>
      </div>

      <div className="flex gap-3">
        <button
          type="submit"
          disabled={submitting}
          className="rounded-md bg-emerald-600 px-4 py-2 text-sm font-medium text-white hover:bg-emerald-700 disabled:opacity-60 transition-colors"
        >
          {submitting ? "Saving..." : existing ? "Save Changes" : "Add Project"}
        </button>
        <button
          type="button"
          onClick={() => router.back()}
          className="rounded-md border border-gray-200 bg-white px-4 py-2 text-sm font-medium text-gray-600 hover:bg-gray-50 transition-colors"
        >
          Cancel
        </button>
      </div>
    </form>
  );
}
