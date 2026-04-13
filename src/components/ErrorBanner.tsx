import { ExclamationTriangleIcon } from "@heroicons/react/24/outline";

interface Props {
  error: string;
  hint?: string;
}

export default function ErrorBanner({ error, hint }: Props) {
  return (
    <div className="flex gap-3 items-start rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
      <ExclamationTriangleIcon className="h-5 w-5 mt-0.5 shrink-0 text-red-500" />
      <div>
        <p className="font-medium">{error}</p>
        {hint && (
          <p className="mt-1 font-mono text-xs bg-red-100 text-red-800 px-2 py-1 rounded mt-2 inline-block">
            {hint}
          </p>
        )}
      </div>
    </div>
  );
}
