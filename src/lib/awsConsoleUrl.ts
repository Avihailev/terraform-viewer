import type { TerraformResource } from "./types";

const CONSOLE = "https://console.aws.amazon.com";
const S3_CONSOLE = "https://s3.console.aws.amazon.com";

export function getAwsConsoleUrl(
  resource: TerraformResource,
  defaultRegion = "us-east-1",
): string | null {
  const region = resource.region ?? defaultRegion;
  const id = resource.id;
  const attrs = resource.attributes;

  if (!id) return null;

  switch (resource.type) {
    // ── EC2 / VPC ──────────────────────────────────────────────────────────
    case "aws_instance":
      return `${CONSOLE}/ec2/v2/home?region=${region}#Instances:instanceId=${id}`;
    case "aws_vpc":
      return `${CONSOLE}/vpc/v2/home?region=${region}#vpcs:VpcId=${id}`;
    case "aws_subnet":
      return `${CONSOLE}/vpc/v2/home?region=${region}#subnets:subnetId=${id}`;
    case "aws_security_group":
      return `${CONSOLE}/ec2/v2/home?region=${region}#SecurityGroups:groupId=${id}`;
    case "aws_internet_gateway":
      return `${CONSOLE}/vpc/v2/home?region=${region}#igws:internetGatewayId=${id}`;
    case "aws_nat_gateway":
      return `${CONSOLE}/vpc/v2/home?region=${region}#NatGateways:natGatewayId=${id}`;
    case "aws_route_table":
      return `${CONSOLE}/vpc/v2/home?region=${region}#routetables:routeTableId=${id}`;
    case "aws_eip":
      return `${CONSOLE}/ec2/v2/home?region=${region}#Addresses:`;
    case "aws_key_pair":
      return `${CONSOLE}/ec2/v2/home?region=${region}#KeyPairs:keyName=${id}`;
    case "aws_launch_template":
      return `${CONSOLE}/ec2/v2/home?region=${region}#LaunchTemplates:`;
    case "aws_autoscaling_group":
      return `${CONSOLE}/ec2/v2/home?region=${region}#AutoScalingGroups:id=${id}`;
    case "aws_lb":
    case "aws_alb":
      return `${CONSOLE}/ec2/v2/home?region=${region}#LoadBalancers:search=${id}`;
    case "aws_lb_target_group":
    case "aws_alb_target_group":
      return `${CONSOLE}/ec2/v2/home?region=${region}#TargetGroups:search=${id}`;
    case "aws_ami":
    case "aws_ami_copy":
      return `${CONSOLE}/ec2/v2/home?region=${region}#Images:imageId=${id}`;
    case "aws_ebs_volume":
      return `${CONSOLE}/ec2/v2/home?region=${region}#Volumes:volumeId=${id}`;
    case "aws_ebs_snapshot":
      return `${CONSOLE}/ec2/v2/home?region=${region}#Snapshots:snapshotId=${id}`;
    case "aws_network_interface":
      return `${CONSOLE}/ec2/v2/home?region=${region}#NIC:networkInterfaceId=${id}`;

    // ── S3 ─────────────────────────────────────────────────────────────────
    case "aws_s3_bucket":
      return `${S3_CONSOLE}/s3/buckets/${id}?region=${region}`;
    case "aws_s3_object":
    case "aws_s3_bucket_object": {
      const bucket = typeof attrs.bucket === "string" ? attrs.bucket : "";
      const key = typeof attrs.key === "string" ? attrs.key : "";
      if (bucket) return `${S3_CONSOLE}/s3/object/${bucket}?region=${region}&prefix=${encodeURIComponent(key)}`;
      return null;
    }

    // ── Lambda ─────────────────────────────────────────────────────────────
    case "aws_lambda_function":
      return `${CONSOLE}/lambda/home?region=${region}#/functions/${id}`;
    case "aws_lambda_layer_version": {
      const layerName = typeof attrs.layer_name === "string" ? attrs.layer_name : id;
      return `${CONSOLE}/lambda/home?region=${region}#/layers/${layerName}`;
    }

    // ── IAM (global) ────────────────────────────────────────────────────────
    case "aws_iam_role":
      return `${CONSOLE}/iam/home#/roles/${id}`;
    case "aws_iam_user":
      return `${CONSOLE}/iam/home#/users/${id}`;
    case "aws_iam_group":
      return `${CONSOLE}/iam/home#/groups/${id}`;
    case "aws_iam_policy":
      return `${CONSOLE}/iam/home#/policies/${attrs.arn ?? id}`;
    case "aws_iam_instance_profile":
      return `${CONSOLE}/iam/home#/instanceprofiles/${id}`;

    // ── RDS ────────────────────────────────────────────────────────────────
    case "aws_db_instance":
    case "aws_rds_cluster":
    case "aws_rds_cluster_instance":
      return `${CONSOLE}/rds/home?region=${region}#database:id=${id}`;

    // ── DynamoDB ───────────────────────────────────────────────────────────
    case "aws_dynamodb_table":
      return `${CONSOLE}/dynamodbv2/home?region=${region}#table?name=${id}`;

    // ── ECS ────────────────────────────────────────────────────────────────
    case "aws_ecs_cluster":
      return `${CONSOLE}/ecs/v2/clusters/${id}/services?region=${region}`;
    case "aws_ecs_service": {
      const cluster =
        typeof attrs.cluster === "string"
          ? attrs.cluster.split("/").pop()
          : "unknown";
      return `${CONSOLE}/ecs/v2/clusters/${cluster}/services/${id}?region=${region}`;
    }
    case "aws_ecs_task_definition":
      return `${CONSOLE}/ecs/v2/task-definitions/${id}?region=${region}`;

    // ── EKS ────────────────────────────────────────────────────────────────
    case "aws_eks_cluster":
      return `${CONSOLE}/eks/home?region=${region}#/clusters/${id}`;
    case "aws_eks_node_group":
      return `${CONSOLE}/eks/home?region=${region}#/clusters/${typeof attrs.cluster_name === "string" ? attrs.cluster_name : ""}/nodegroups/${id}`;

    // ── SNS ────────────────────────────────────────────────────────────────
    case "aws_sns_topic":
      return `${CONSOLE}/sns/v3/home?region=${region}#/topics/${attrs.arn ?? id}`;

    // ── SQS ────────────────────────────────────────────────────────────────
    case "aws_sqs_queue": {
      const url = typeof attrs.url === "string" ? attrs.url : id;
      return `${CONSOLE}/sqs/v3/home?region=${region}#/queues/${encodeURIComponent(url)}`;
    }

    // ── CloudFront (global) ─────────────────────────────────────────────────
    case "aws_cloudfront_distribution":
      return `${CONSOLE}/cloudfront/v4/home#/distributions/${id}`;

    // ── Route53 (global) ────────────────────────────────────────────────────
    case "aws_route53_zone":
      return `${CONSOLE}/route53/v2/hostedzones#ListRecordSets/${id.replace(/\.$/, "")}`;

    // ── Secrets Manager ─────────────────────────────────────────────────────
    case "aws_secretsmanager_secret":
      return `${CONSOLE}/secretsmanager/home?region=${region}#!/listSecrets`;

    // ── KMS ────────────────────────────────────────────────────────────────
    case "aws_kms_key":
      return `${CONSOLE}/kms/home?region=${region}#/kms/keys/${id}`;

    // ── ECR ────────────────────────────────────────────────────────────────
    case "aws_ecr_repository": {
      const accountId = typeof attrs.registry_id === "string" ? attrs.registry_id : "";
      return `${CONSOLE}/ecr/repositories/private/${accountId}/${id}?region=${region}`;
    }

    // ── API Gateway ────────────────────────────────────────────────────────
    case "aws_api_gateway_rest_api":
    case "aws_apigatewayv2_api":
      return `${CONSOLE}/apigateway/main/apis/${id}/routes?region=${region}`;

    // ── CloudFormation ──────────────────────────────────────────────────────
    case "aws_cloudformation_stack":
      return `${CONSOLE}/cloudformation/home?region=${region}#/stacks/stackinfo?stackId=${encodeURIComponent(typeof attrs.id === "string" ? attrs.id : id)}`;

    // ── ElastiCache ─────────────────────────────────────────────────────────
    case "aws_elasticache_cluster":
    case "aws_elasticache_replication_group":
      return `${CONSOLE}/elasticache/home?region=${region}#/redis/${id}`;

    // ── OpenSearch / Elasticsearch ──────────────────────────────────────────
    case "aws_elasticsearch_domain":
    case "aws_opensearch_domain":
      return `${CONSOLE}/aos/home?region=${region}#opensearch/domains/${id}`;

    // ── CodePipeline ────────────────────────────────────────────────────────
    case "aws_codepipeline":
      return `${CONSOLE}/codesuite/codepipeline/pipelines/${id}/view?region=${region}`;

    // ── CodeBuild ───────────────────────────────────────────────────────────
    case "aws_codebuild_project":
      return `${CONSOLE}/codesuite/codebuild/${region}/projects/${id}/history?region=${region}`;

    // ── Cognito ─────────────────────────────────────────────────────────────
    case "aws_cognito_user_pool":
      return `${CONSOLE}/cognito/v2/idp/user-pools/${id}/users?region=${region}`;

    // ── Step Functions ──────────────────────────────────────────────────────
    case "aws_sfn_state_machine":
      return `${CONSOLE}/states/home?region=${region}#/statemachines/view/${attrs.arn ?? id}`;

    // ── Kinesis ─────────────────────────────────────────────────────────────
    case "aws_kinesis_stream":
      return `${CONSOLE}/kinesis/home?region=${region}#/streams/details/${id}/monitoring`;
    case "aws_kinesis_firehose_delivery_stream":
      return `${CONSOLE}/firehose/home?region=${region}#/details/${id}`;

    // ── SES ─────────────────────────────────────────────────────────────────
    case "aws_ses_email_identity":
    case "aws_ses_domain_identity":
      return `${CONSOLE}/ses/home?region=${region}#/verified-identities`;

    // ── VPN / Direct Connect ────────────────────────────────────────────────
    case "aws_vpn_gateway":
      return `${CONSOLE}/vpc/v2/home?region=${region}#VpnGateways:`;
    case "aws_customer_gateway":
      return `${CONSOLE}/vpc/v2/home?region=${region}#CustomerGateways:`;

    // ── EFS ─────────────────────────────────────────────────────────────────
    case "aws_efs_file_system":
      return `${CONSOLE}/efs/home?region=${region}#/file-systems/${id}`;

    default:
      return null;
  }
}
