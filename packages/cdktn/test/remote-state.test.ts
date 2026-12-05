// Copyright (c) HashiCorp, Inc
// SPDX-License-Identifier: MPL-2.0
import { TerraformStack, Testing } from "../src";
import * as b from "../src/backends";
import { TestResource } from "./helper";
import { TestProvider } from "./helper/provider";

test("local", () => {
  const app = Testing.app();
  const stack = new TerraformStack(app, "test");

  new b.DataTerraformRemoteStateLocal(stack, "remote", {
    path: "relative/path/to/terraform.tfstate",
    workspaceDir: "local_workspace",
  });

  expect(Testing.synth(stack)).toMatchSnapshot();
});

test("remote", () => {
  const app = Testing.app();
  const stack = new TerraformStack(app, "test");

  new b.DataTerraformRemoteState(stack, "remote", {
    hostname: "app.terraform.io",
    organization: "company",

    workspaces: {
      name: "my-app-prod",
    },
  });

  expect(Testing.synth(stack)).toMatchSnapshot();
});

test("azurerm", () => {
  const app = Testing.app();
  const stack = new TerraformStack(app, "test");

  new b.DataTerraformRemoteStateAzurerm(stack, "remote", {
    resourceGroupName: "StorageAccount-ResourceGroup",
    storageAccountName: "abcd1234",
    containerName: "tfstate",
    key: "prod.terraform.tfstate",
    clientId: "ARM_CLIENT_ID",
    clientSecret: "ARM_CLIENT_SECRET",
    endpoint: "ARM_ENDPOINT",
    environment: "public",
  });

  expect(Testing.synth(stack)).toMatchSnapshot();
});

test("consul", () => {
  const app = Testing.app();
  const stack = new TerraformStack(app, "test");

  new b.DataTerraformRemoteStateConsul(stack, "remote", {
    address: "demo.consul.io",
    scheme: "https",
    path: "full/path",
    accessToken: "CONSUL_HTTP_TOKEN",
    caFile: "CONSUL_CACERT",
    certFile: "CONSUL_CLIENT_CERT",
    datacenter: "agent",
    gzip: true,
    httpAuth: "CONSUL_HTTP_AUTH",
    keyFile: "CONSUL_CLIENT_KEY",
    lock: true,
  });

  expect(Testing.synth(stack)).toMatchSnapshot();
});

test("cos", () => {
  const app = Testing.app();
  const stack = new TerraformStack(app, "test");

  new b.DataTerraformRemoteStateCos(stack, "remote", {
    region: "ap-guangzhou",
    bucket: "bucket-for-terraform-state-1258798060",
    prefix: "terraform/state",
    secretId: "TENCENTCLOUD_SECRET_ID",
    secretKey: "TENCENTCLOUD_SECRET_KEY",
    acl: "private",
    encrypt: true,
    key: "terraform.tfstate",
  });

  expect(Testing.synth(stack)).toMatchSnapshot();
});

test("gcs", () => {
  const app = Testing.app();
  const stack = new TerraformStack(app, "test");

  new b.DataTerraformRemoteStateGcs(stack, "remote", {
    bucket: "tf-state-prod",
    prefix: "terraform/state",
    accessToken: "Authorization: Bearer",
    credentials: "GOOGLE_BACKEND_CREDENTIALS",
    encryptionKey: "GOOGLE_ENCRYPTION_KEY",
  });

  expect(Testing.synth(stack)).toMatchSnapshot();
});

test("http", () => {
  const app = Testing.app();
  const stack = new TerraformStack(app, "test");

  new b.DataTerraformRemoteStateHttp(stack, "remote", {
    address: "http://myrest.api.com/foo",
    lockAddress: "http://myrest.api.com/foo",
    unlockAddress: "http://myrest.api.com/foo",
    lockMethod: "LOCK",
    password: "HTTP basic auth password",
    retryMax: 2,
    retryWaitMax: 30,
    retryWaitMin: 1,
    skipCertVerification: false,
    unlockMethod: "UNLOCK",
    updateMethod: "POST",
    username: "HTTP basic auth user",
  });

  expect(Testing.synth(stack)).toMatchSnapshot();
});

test("oss", () => {
  const app = Testing.app();
  const stack = new TerraformStack(app, "test");

  new b.DataTerraformRemoteStateOss(stack, "remote", {
    bucket: "bucket-for-terraform-state",
    prefix: "path/mystate",
    key: "version-1.tfstate",
    region: "cn-beijing",
    tablestoreEndpoint: "https://terraform-remote.cn-hangzhou.ots.aliyuncs.com",
    tablestoreTable: "statelock",
    accessKey: "ALICLOUD_ACCESS_KEY",
    secretKey: "ALICLOUD_SECRET_KEY",
    securityToken: "ALICLOUD_SECURITY_TOKEN",
    ecsRoleName: "RAM Role Name",
    acl: "object acl",
    assumeRole: {
      roleArn: "ALICLOUD_ASSUME_ROLE_ARN",
      policy: "restrictive policy",
      sessionName: "ALICLOUD_ASSUME_ROLE_SESSION_NAME",
      sessionExpiration: 3600,
    },
    encrypt: true,
    endpoint: "ALICLOUD_OSS_ENDPOINT",
    profile: "ALICLOUD_PROFILE",
    sharedCredentialsFile: "ALICLOUD_SHARED_CREDENTIALS_FILE",
  });

  expect(Testing.synth(stack)).toMatchSnapshot();
});

test("pg", () => {
  const app = Testing.app();
  const stack = new TerraformStack(app, "test");

  new b.DataTerraformRemoteStatePg(stack, "remote", {
    connStr: "postgres://user:pass@db.example.com/terraform_backend",
    schemaName: "terraform_remote_state",
    skipSchemaCreation: true,
  });

  expect(Testing.synth(stack)).toMatchSnapshot();
});

describe("s3", () => {
  const createStack = (
    override: Partial<b.DataTerraformRemoteStateS3Config>,
  ) => {
    const app = Testing.app();
    const stack = new TerraformStack(app, "test");

    const remoteState = new b.DataTerraformRemoteStateS3(stack, "remote", {
      bucket: "mybucket",
      key: "path/to/my/key",
      region: "us-east-1",
      endpoint: "AWS_S3_ENDPOINT",
      encrypt: true,
      acl: "Canned ACL",
      accessKey: "AWS_ACCESS_KEY_ID",
      secretKey: "AWS_SECRET_ACCESS_KEY",
      kmsKeyId: "ARN of a KMS Key",
      useLockfile: false,
      dynamodbTable: "DynamoDB table",
      profile: "AWS_PROFILE",
      sharedCredentialsFile: "~/.aws/credentials",
      token: "AWS_SESSION_TOKEN",
      roleArn: "role to be assumed",
      assumeRolePolicy: "permissions for assuming role",
      externalId: "external ID",
      sessionName: "role session name",
      workspaceKeyPrefix: "env:",
      dynamodbEndpoint: "AWS_DYNAMODB_ENDPOINT",
      iamEndpoint: "AWS_IAM_ENDPOINT",
      stsEndpoint: "AWS_STS_ENDPOINT",
      forcePathStyle: false,
      skipCredentialsValidation: false,
      skipMetadataApiCheck: true,
      sseCustomerKey: "AWS_SSE_CUSTOMER_KEY",
      maxRetries: 5,
      ...override,
    });

    return {
      app,
      stack,
      remoteState,
    };
  };

  test("with `useLockfile: false` & `dynamodbTable` set", () => {
    const { stack } = createStack({ useLockfile: false });
    expect(Testing.synth(stack)).toMatchSnapshot();
  });

  test("with `useLockfile: true` & `dynamodbTable` set", () => {
    const { stack } = createStack({ useLockfile: true });
    expect(Testing.synth(stack)).toMatchSnapshot();
  });

  test("with `useLockfile: false` & `dynamodbTable` NOT set", () => {
    const { stack } = createStack({
      useLockfile: false,
      dynamodbTable: undefined,
    });
    expect(Testing.synth(stack)).toMatchSnapshot();
  });

  test("with `useLockfile: true` & `dynamodbTable` NOT set", () => {
    const { stack } = createStack({
      useLockfile: true,
      dynamodbTable: undefined,
    });
    expect(Testing.synth(stack)).toMatchSnapshot();
  });

  test("with options", () => {
    const app = Testing.app();
    const stack = new TerraformStack(app, "test");

    new b.DataTerraformRemoteStateS3(stack, "remote", {
      bucket: "mybucket",
      key: "path/to/my/key",
      workspace: "my_workspace",
      defaults: {
        someProp: "some_value",
      },
    });

    expect(Testing.synth(stack)).toMatchSnapshot();
  });

  describe("deprecated top-level assume-role options", () => {
    function remoteStateConfig(targetVersions?: Record<string, string>) {
      const app = Testing.app({
        context: targetVersions ? { targetVersions } : undefined,
      });
      const stack = new TerraformStack(app, "test");
      new b.DataTerraformRemoteStateS3(stack, "remote", {
        bucket: "mybucket",
        key: "path/to/my/key",
        roleArn: "arn:aws:iam::123456789012:role/state",
        externalId: "external-id",
      });
      return { stack, synth: () => Testing.synth(stack, true) };
    }

    test("render inside assume_role for terraform 1.6+ and opentofu", () => {
      const { synth } = remoteStateConfig({
        terraform: ">=1.6.0",
        opentofu: ">=1.6.0",
      });
      expect(
        JSON.parse(synth()).data.terraform_remote_state.remote.config,
      ).toEqual({
        bucket: "mybucket",
        key: "path/to/my/key",
        assume_role: {
          role_arn: "arn:aws:iam::123456789012:role/state",
          external_id: "external-id",
        },
      });
    });

    test("render at the top level for terraform below 1.6", () => {
      const { synth } = remoteStateConfig({ terraform: "~1.5.7" });
      expect(
        JSON.parse(synth()).data.terraform_remote_state.remote.config,
      ).toEqual({
        bucket: "mybucket",
        key: "path/to/my/key",
        role_arn: "arn:aws:iam::123456789012:role/state",
        external_id: "external-id",
      });
    });

    test("fail validation for the default targets", () => {
      const { synth } = remoteStateConfig();
      expect(synth).toThrow(
        "The deprecated S3 option(s) roleArn, externalId can't be rendered for every targeted version",
      );
    });

    test("render for the targets of the stack that reads the state", () => {
      const app = Testing.app();
      const producer = new TerraformStack(app, "producer");
      producer.node.setContext("targetVersions", { terraform: ">=1.6.0" });
      const backend = new b.S3Backend(producer, {
        bucket: "mybucket",
        key: "k",
        roleArn: "arn",
      });
      const consumer = new TerraformStack(app, "consumer");
      consumer.node.setContext("targetVersions", { terraform: "~1.5.7" });
      backend.getRemoteStateDataSource(consumer, "remote", "producer");

      expect(
        JSON.parse(Testing.synth(producer, true)).terraform.backend.s3,
      ).toEqual({
        bucket: "mybucket",
        key: "k",
        assume_role: { role_arn: "arn" },
      });
      expect(
        JSON.parse(Testing.synth(consumer, true)).data.terraform_remote_state
          .remote.config,
      ).toEqual({ bucket: "mybucket", key: "k", role_arn: "arn" });
    });
  });

  test("reference", () => {
    const app = Testing.app();
    const stack = new TerraformStack(app, "test");

    new TestProvider(stack, "provider", {});

    const remoteState = new b.DataTerraformRemoteStateS3(stack, "remote", {
      bucket: "mybucket",
      key: "path/to/my/key",
    });

    new TestResource(stack, "test_resource", {
      name: remoteState.getString("name"),
    });

    expect(Testing.synth(stack)).toMatchSnapshot();
  });
});
