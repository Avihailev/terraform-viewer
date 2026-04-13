"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import ErrorBanner from "./ErrorBanner";
import LoadingSpinner from "./LoadingSpinner";
import type { Environment } from "@/lib/types";

interface Props {
  existing?: Environment;
}

export default function EnvForm({ existing }: Props) {
  const router = useRouter();
  const [name, setName] = useState(existing?.name ?? "");
  const [awsProfile, setAwsProfile] = useState(existing?.aws_profile ?? "");
  const [profiles, setProfiles] = useState<string[]>([]);
  const [profilesLoading, setProfilesLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [apiError, setApiError] = useState<{ error: string; hint?: string } | null>(null);

  useEffect(() => {
    fetch("/api/aws-profiles")
      .then((r) => r.json())
      .then((data) => {
        setProfiles(data.profiles ?? []);
        // pre-select "default" if creating and no value set yet
        if (!existing && data.profiles?.length > 0 && !awsProfile) {
          setAwsProfile(data.profiles[0]);
        }
      })
      .catch(() => {})
      .finally(() => setProfilesLoading(false));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    setApiError(null);

    const url = existing
      ? `/api/environments/${existing.id}`
      : "/api/environments";
    const method = existing ? "PUT" : "POST";

    const res = await fetch(url, {
      method,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name: name.trim(), aws_profile: awsProfile.trim() }),
    });

    setSubmitting(false);

    if (!res.ok) {
      const data = await res.json();
      setApiError(data);
      return;
    }

    router.push("/environments");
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
          placeholder="production"
          className="w-full rounded-md border border-gray-200 bg-white px-3 py-2 text-sm text-gray-800 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-emerald-400"
        />
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          AWS Profile
        </label>

        {profilesLoading ? (
          <div className="py-2">
            <LoadingSpinner label="Loading profiles from ~/.aws/config..." />
          </div>
        ) : profiles.length > 0 ? (
          <>
            <select
              required
              value={awsProfile}
              onChange={(e) => setAwsProfile(e.target.value)}
              className="w-full rounded-md border border-gray-200 bg-white px-3 py-2 text-sm text-gray-800 focus:outline-none focus:ring-2 focus:ring-emerald-400"
            >
              <option value="" disabled>
                Select a profile...
              </option>
              {profiles.map((p) => (
                <option key={p} value={p}>
                  {p}
                </option>
              ))}
            </select>
            <p className="mt-1 text-xs text-gray-500">
              Loaded from{" "}
              <code className="bg-gray-100 px-1 rounded">~/.aws/config</code> and{" "}
              <code className="bg-gray-100 px-1 rounded">~/.aws/credentials</code>.
            </p>
          </>
        ) : (
          <>
            <input
              type="text"
              required
              value={awsProfile}
              onChange={(e) => setAwsProfile(e.target.value)}
              placeholder="my-aws-profile"
              className="w-full rounded-md border border-gray-200 bg-white px-3 py-2 text-sm text-gray-800 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-emerald-400"
            />
            <p className="mt-1 text-xs text-gray-500">
              No profiles found in{" "}
              <code className="bg-gray-100 px-1 rounded">~/.aws/</code>. Enter the
              profile name manually.
            </p>
          </>
        )}

        {awsProfile && (
          <p className="mt-1 text-xs text-amber-600">
            For SSO profiles, ensure you have run{" "}
            <code className="bg-amber-50 px-1 rounded">
              aws sso login --profile {awsProfile}
            </code>{" "}
            before loading resources.
          </p>
        )}
      </div>

      <div className="flex gap-3">
        <button
          type="submit"
          disabled={submitting}
          className="rounded-md bg-emerald-600 px-4 py-2 text-sm font-medium text-white hover:bg-emerald-700 disabled:opacity-60 transition-colors"
        >
          {submitting ? "Saving..." : existing ? "Save Changes" : "Create Environment"}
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
