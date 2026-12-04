# Cadence Web UI

[![Build Status](https://github.com/cadence-workflow/cadence-web/actions/workflows/build.yml/badge.svg)](https://github.com/cadence-workflow/cadence-web/actions/workflows/build.yml) [![Docker Status](https://github.com/cadence-workflow/cadence-web/actions/workflows/docker_publish.yml/badge.svg)](https://hub.docker.com/r/ubercadence/web/tags)
[![Slack Status](https://img.shields.io/badge/slack-join_chat-white.svg?logo=slack&style=social)](https://communityinviter.com/apps/cloud-native/cncf)
[![FOSSA Status](https://app.fossa.com/api/projects/git%2Bgithub.com%2Fcadence-workflow%2Fcadence-web.svg?type=shield)](https://app.fossa.com/projects/git%2Bgithub.com%2Fcadence-workflow%2Fcadence-web?ref=badge_shield)

Cadence is a distributed, scalable, durable, and highly available orchestration engine we developed at Uber Engineering to execute asynchronous long-running business logic in a scalable and resilient way.

This web UI is used to view workflows from [Cadence][cadence], see what's running, and explore and debug workflow executions.

## Getting Started

### Using cadence-web

The latest version of `cadence-web` is included in the `cadence` composed docker containers in the [main Cadence repository][cadence]. Follow the instructions there to get started.

```
docker-compose -f docker/docker-compose.yml up
```

### Configuration

Set these environment variables if you need to change their defaults.

| Variable                     | Description                                                                                                     | Default          |
| ---------------------------- | --------------------------------------------------------------------------------------------------------------- | ---------------- |
| CADENCE_GRPC_PEERS           | Comma-delimited list of gRPC peers                                                                              | 127.0.0.1:7833   |
| CADENCE_GRPC_SERVICES_NAMES  | Comma-delimited list of gRPC services to call                                                                   | cadence-frontend |
| CADENCE_CLUSTERS_NAMES       | Comma-delimited list of cluster names                                                                           | cluster0         |
| CADENCE_WEB_PORT             | HTTP port to serve on                                                                                           | 8088             |
| CADENCE_WEB_HOSTNAME         | Host name to serve on                                                                                           | 0.0.0.0          |
| CADENCE_ADMIN_SECURITY_TOKEN | Admin token for accessing admin methods                                                                         | ''               |
| CADENCE_WEB_AUTH_STRATEGY    | Auth strategy resolver. Supported values: `disabled` or `jwt`; invalid or unset values fall back to `disabled`. | disabled         |
| CADENCE_GRPC_TLS_CA_FILE     | Path to root CA certificate file for enabling one-way TLS on gRPC connections                                   | ''               |
| CADENCE_WEB_SERVICE_NAME     | Name of the web service used as GRPC caller and OTEL resource name                                              | cadence-web      |

Note: To connect `cadence-web` to multiple clusters, you will need to add comma-delimted entries for `CADENCE_GRPC_PEERS`, `CADENCE_GRPC_SERVICES_NAMES` & `CADENCE_CLUSTERS_NAMES` for each cluster (each cluster values are grouped by their index within the Comma-delimited lists).

Example:

```
CADENCE_GRPC_PEERS=127.0.0.1:3000,127.0.0.1:5000
CADENCE_GRPC_SERVICES_NAMES=cadence-frontend-cluster0,cadence-frontend-cluster1
CADENCE_CLUSTERS_NAMES=cluster0,cluster1
```

#### Health check

`GET /api/health` is an unauthenticated liveness endpoint. A process that is serving returns HTTP 200 and `{ "status": "ok" }`. The response sets `Cache-Control: no-store`. The probe does not call Cadence. Point load balancer and orchestrator probes at this path.

#### JWT Authentication (cookie)

`CADENCE_WEB_AUTH_STRATEGY` is resolved server-side to one of the supported auth strategies: `disabled` or `jwt`. Invalid or unset values fall back to `disabled`.

When the resolved strategy is `jwt`, cadence-web authenticates using a cookie:

- Cookie name: `cadence-authorization`
- Cookie value: raw JWT string

To integrate an upstream proxy / IdP, set the cookie for the cadence-web origin:

```
Set-Cookie: cadence-authorization=<JWT>; Path=/; HttpOnly; SameSite=Lax; Secure
```

You can also set/clear the cookie via `POST /api/auth/token` and `DELETE /api/auth/token`, or paste a JWT on the `/login` page. Requests without a valid session are redirected there.

See [docs/auth.md](docs/auth.md) for operator setup (`disabled` / `jwt`) and a developer guide to the strategy architecture and adding new strategies.

#### Feature flags

Feature flags control various UI features and functionality in `cadence-web`. These can be configured using environment variables.

| Feature                          | Description                                                                                                                                                                                                      | Environment Variable Configuration                              | Minimum Cadence Server Version |
| -------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------- | ------------------------------ |
| **Workflow Diagnostics**         | Workflow diagnostics APIs and UI for debugging workflows                                                                                                                                                         | `CADENCE_WORKFLOW_DIAGNOSTICS_ENABLED=true`                     | 1.3.1+                         |
| **Workflow Home Page**           | Renders a Markdoc page from the `home` workflow query in a Home tab.                                                                                                                                             | `CADENCE_WORKFLOW_HOME_ENABLED=true`                            | N/A                            |
| **Default Archival Search**      | Shows the default workflow search input and query input for archival workflows page. Default search is disabled by default as it doesn't work well with S3 implementation                                        | `CADENCE_ARCHIVAL_DEFAULT_SEARCH_ENABLED=true`                  | N/A                            |
| **Failover History List**        | List and filter domain failovers                                                                                                                                                                                 | `CADENCE_FAILOVER_HISTORY_ENABLED=true`                         | 1.4.0+                         |
| **Batch Actions**                | View/hide batch actions (terminate/cancel/signal) UI for workflows. Only works for users with access for cadence-system domain. Access can be scoped: everyone, domain admins, or users with domain write access | `CADENCE_BATCH_ACTIONS_UI_ENABLED=ENABLED` (or `ADMIN`/`WRITE`) | 1.4.0+                         |
| **Schedules**                    | UI for viewing and managing Cadence Schedules (create, list, pause/unpause, view schedule details and runs)                                                                                                      | `CADENCE_SCHEDULES_ENABLED=true`                                | 1.4.1+                         |
| **Workflows List**               | New & customizable Workflows List for viewing workflows                                                                                                                                                          | `CADENCE_WORKFLOWS_LIST_ENABLED=true`                           | N/A                            |
| **List Workflows Partial Match** | Partial (prefix) matching on workflow search inputs when listing workflows. Requires advanced visibility to be enabled on the cluster                                                                            | `CADENCE_LIST_WORKFLOWS_PARTIAL_MATCH_ENABLED=true`             | 1.4.1+                         |

**Note:** For advanced customization, feature flags can be modified through resolvers in the dynamic config system ([`src/config/dynamic/resolvers`](src/config/dynamic/resolvers)).

#### Markdown in Queries

Workflow queries can return markdown with interactive buttons for signaling and starting workflows, powered by [Markdoc](https://markdoc.io/). When rendered on a workflow page, buttons automatically inherit `domain`, `cluster`, `workflowId`, and `runId` from the page context so workflow authors don't need to hardcode them.

A live reference and test page is available at `/docs` when cadence-web is running. See the [cadence-samples query example](https://github.com/cadence-workflow/cadence-samples/tree/master/new_samples) for a working implementation.

### Using TLS for gRPC

You can run cadence-web with secure gRPC TLS communication by passing your CA certificate file to the container and configure the environment variable accordingly.

#### Steps to Pass the Certificate File in Docker

1. **Prepare your CA certificate file:**  
   Ensure you have the root CA file (e.g., `ca.pem`) accessible on your host machine.

2. **Mount the certificate file into the container:**  
   Use Docker volume mounting (`-v` or `--volume`) to make the certificate file available inside the container at a known path.

3. **Set the `CADENCE_GRPC_TLS_CA_FILE` environment variable to the mounted certificate path:**

Example command (for Linux):

```bash
docker run -it --rm \
  -p 8088:8088  \
  -v /path/on/host/ca.pem:/etc/certs/ca.pem:ro \
  -e CADENCE_GRPC_TLS_CA_FILE=/etc/certs/ca.pem \
  -e CADENCE_GRPC_PEERS=<cadence-frontend-host>:7833 \
  ubercadence/web:latest
```

- Replace `/path/on/host/ca.pem` with the actual location of your CA certificate on the host system.
- `CADENCE_GRPC_TLS_CA_FILE` must point to the path inside the container where the certificate is mounted.
- Replace `<cadence-frontend-host>` with the host of the TLS-enabled Cadence frontend. Without `CADENCE_GRPC_PEERS`, the container uses the default `127.0.0.1:7833`, which is the container itself.

## Building & developing cadence-web

`cadence-web` requires node `v24` or greater and npm `v11.10` or greater to be able to run correctly (see `engines` in [package.json](package.json)).

### Creating a production build

To create a production build, follow these steps:

1. Install npm packages and download idls

```
npm install && npm run install-idl && npm run generate:idl
```

2. Build the project files

```
npm run build
```

3. After building the code, start the server by running this command from the same directory as the build

```
npm start
```

4. Once the webapp is ready, access it through `localhost:8088` (port can be changed using `CADENCE_WEB_PORT` environment variable)

### Running development environment

To run the development server, follow these steps:

1. Install npm packages and download idls

```
npm install && npm run install-idl && npm run generate:idl
```

2. Run the development server using

```
npm run dev
```

3. Once the webapp is ready, access it through `localhost:8088` (port can be changed using `CADENCE_WEB_PORT` environment variable)

Note: For contribution we recommend using dev containers, check [VSCode Dev Containers](#using-vscode-dev-containers) for more information

#### Using VSCode Dev Containers

1. Set up the [Remote Containers plugin](https://marketplace.visualstudio.com/items?itemName=ms-vscode-remote.remote-containers) in VSCode.
2. Open the cadence-web directory in VSCode.
3. Make sure to update `CADENCE_GRPC_PEERS` with the correct host. (If you are connecting to a server on a container host machine use `host.docker.internal:7833`, where `7833` is the gRPC port for a running [cadence-frontend](https://github.com/cadence-workflow/cadence/tree/master/service/frontend) service)
4. Use the Command Palette to select the 'Reopen folder in Container' option
5. Follow the same commands listed in [Running development environment](#running-development-environment).

#### Developing cadence-web against cadence composed docker

To start development against dockerized cadence services, run the following command from the root of the project

```
docker-compose -f docker-compose-backend-services.yml up
```

You can customize the YAML file or reuse configurations from the [cadence repository](https://github.com/cadence-workflow/cadence/tree/master/docker). (In case of reusing existing files: ensure that cadence-web is not included in the composed container services, or just remove it)

After running `cadence`, start `cadence-web` for development using one of the previous methods ([Running development environment](#running-development-environment), [VSCode Dev Containers](#using-vscode-dev-containers))

### Storybook

Storybook shows UI components on their own, with mock data.

To run Storybook locally:

```
npm run storybook
```

Open `localhost:6006` to view it.

To build a static Storybook site:

```
npm run build-storybook
```

This writes static files to `storybook-static`.

To share a live preview link from your fork, see [Publish a personal Storybook preview](./CONTRIBUTING.md#publish-a-personal-storybook-preview) in `CONTRIBUTING.md`.

### Updating IDLs

To update the Cadence IDL files:

1. Update the commit hash in `package.json` under `config.cadence_idl_version` to the latest commit hash from the [cadence-idl repository](https://github.com/cadence-workflow/cadence-idl).

2. Download the new IDL files:

```
npm run install-idl
```

3. Generate TypeScript types from the IDL files:

```
npm run generate:idl
```

4. Check for errors:

```
npm run lint && npm run typecheck && npm run test
```

5. Run cadence-web locally to sanity-check if everything works as expected (see [Running development environment](#running-development-environment))

6. Fix any errors that arise from the updated IDL files.

### NPM scripts

| script            | Description                                                                                      |
| ----------------- | ------------------------------------------------------------------------------------------------ |
| build             | Generate a production build                                                                      |
| start             | Start server for existing production build                                                       |
| dev               | Run a development server                                                                         |
| install-idl       | Download idl files required for building/running the project                                     |
| generate:idl      | Move idl files inside the project and generate typescript types for them                         |
| test              | Run all test cases. To pass extra jest flags, use environment specific scripts e.g. test:unit:\* |
| test:unit         | Run all unit tests. To pass extra jest flags, use environment specific scripts e.g. test:unit:\* |
| test:unit:browser | Run only browser unit tests                                                                      |
| test:unit:node    | Run only node unit tests                                                                         |
| lint              | Run eslint                                                                                       |
| typecheck         | Run typescript checks                                                                            |
| storybook         | Run Storybook locally on port 6006                                                               |
| build-storybook   | Build a static Storybook site into `storybook-static`                                            |

## Contributing

We'd love your help in making the Cadence Web UI great. Please review our [contribution guidelines](CONTRIBUTING.md).

If you'd like to propose a new feature or discuss issues, join the [CNCF Slack workspace](https://communityinviter.com/apps/cloud-native/cncf) in the **#cadence-users** channel to start a discussion.

## License

Apache 2.0 License, please see [LICENSE](https://github.com/cadence-workflow/cadence-web/blob/master/LICENSE) for details.

[cadence]: https://github.com/cadence-workflow/cadence


[![FOSSA Status](https://app.fossa.com/api/projects/git%2Bgithub.com%2Fcadence-workflow%2Fcadence-web.svg?type=large)](https://app.fossa.com/projects/git%2Bgithub.com%2Fcadence-workflow%2Fcadence-web?ref=badge_large)