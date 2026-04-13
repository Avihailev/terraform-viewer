export interface Environment {
  id: number;
  name: string;
  aws_profile: string;
  created_at: string;
  updated_at: string;
}

export interface Project {
  id: number;
  env_id: number;
  name: string;
  s3_bucket: string;
  s3_key: string;
  s3_region: string | null;
  created_at: string;
  updated_at: string;
}

export interface TerraformResource {
  type: string;
  name: string;
  module: string | null;
  provider: string;
  mode: string;
  id: string | null;
  arn: string | null;
  region: string | null;
  instanceKey: string | number | null;
  attributes: Record<string, unknown>;
  projectId?: number;
  projectName?: string;
}

export interface TerraformMeta {
  terraform_version: string;
  serial: number;
  lineage: string;
}

export interface ApiError {
  error: string;
  hint?: string;
}
