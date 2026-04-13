import type { TerraformResource, TerraformMeta } from "./types";

interface RawState {
  version: number;
  terraform_version: string;
  serial: number;
  lineage: string;
  resources: RawResource[];
}

interface RawResource {
  mode: string;
  type: string;
  name: string;
  module?: string;
  provider: string;
  instances: RawInstance[];
}

interface RawInstance {
  index_key?: string | number;
  attributes?: Record<string, unknown>;
}

export function parseState(json: string): {
  resources: TerraformResource[];
  meta: TerraformMeta;
} {
  let state: RawState;
  try {
    state = JSON.parse(json);
  } catch {
    throw new Error("PARSE_ERROR");
  }

  if (!state.resources || !Array.isArray(state.resources)) {
    throw new Error("MISSING_RESOURCES");
  }

  if (state.version !== 3 && state.version !== 4) {
    throw new Error(`UNSUPPORTED_VERSION:${state.version}`);
  }

  const resources: TerraformResource[] = [];

  for (const res of state.resources) {
    for (const instance of res.instances ?? []) {
      const attrs = instance.attributes ?? {};
      resources.push({
        type: res.type,
        name: res.name,
        module: res.module ?? null,
        provider: res.provider,
        mode: res.mode,
        id: typeof attrs.id === "string" ? attrs.id : null,
        arn: typeof attrs.arn === "string" ? attrs.arn : null,
        region: typeof attrs.region === "string" ? attrs.region : null,
        instanceKey: instance.index_key ?? null,
        attributes: attrs,
      });
    }
  }

  return {
    resources,
    meta: {
      terraform_version: state.terraform_version ?? "",
      serial: state.serial ?? 0,
      lineage: state.lineage ?? "",
    },
  };
}

export function parseStateError(err: unknown): { error: string; hint?: string } {
  if (err instanceof Error) {
    if (err.message === "PARSE_ERROR") {
      return {
        error: "Failed to parse Terraform state file.",
        hint: "The file does not appear to be valid JSON. Check that it is not encrypted or compressed.",
      };
    }
    if (err.message === "MISSING_RESOURCES") {
      return {
        error: "Malformed Terraform state file.",
        hint: "The state file is missing the 'resources' field.",
      };
    }
    if (err.message.startsWith("UNSUPPORTED_VERSION:")) {
      const v = err.message.split(":")[1];
      return {
        error: `Unsupported state file version: ${v}.`,
        hint: "This tool supports Terraform state format versions 3 and 4.",
      };
    }
    return { error: err.message };
  }
  return { error: "Failed to parse state file." };
}
