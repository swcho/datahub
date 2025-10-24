# DataHub TypeScript Ingestion Example

This example demonstrates how to ingest metadata into DataHub using TypeScript and Node.js. Since DataHub doesn't have an official TypeScript SDK, this example shows how to interact with DataHub's REST and GraphQL APIs directly using HTTP clients.

## Table of Contents

- [Prerequisites](#prerequisites)
- [Quick Start](#quick-start)
- [Architecture Overview](#architecture-overview)
- [Installation](#installation)
- [Running DataHub Locally](#running-datahub-locally)
- [Running Examples](#running-examples)
- [API Overview](#api-overview)
- [Code Structure](#code-structure)
- [Common Use Cases](#common-use-cases)
- [Troubleshooting](#troubleshooting)
- [Additional Resources](#additional-resources)

## Prerequisites

- Node.js 18+ and npm
- Docker and Docker Compose
- At least 8GB of available RAM for DataHub services

## Quick Start

```bash
# 1. Start DataHub locally
docker-compose up -d

# 2. Wait for services to be healthy (2-3 minutes)
docker-compose ps

# 3. Install dependencies
npm install

# 4. Copy environment file
cp .env.example .env

# 5. Run the basic example
npm start

# 6. Try specific examples
npm run ingest:dataset
npm run ingest:lineage
npm run ingest:tags
npm run query:search
```

Access DataHub UI at: http://localhost:9002

## Architecture Overview

DataHub is a **schema-first, event-driven metadata platform** with these core components:

### Core Services

1. **GMS (Generalized Metadata Service)** - Java/Spring backend (port 8080)
   - REST API for metadata ingestion
   - GraphQL API for queries and mutations
   - Handles metadata storage and retrieval

2. **Frontend** - React application (port 9002)
   - User interface for browsing metadata
   - Consumes GraphQL APIs

3. **Elasticsearch** - Search and indexing (port 9200)
4. **MySQL** - Relational metadata storage (port 3306)
5. **Kafka** - Event streaming (port 9092)
6. **Neo4j** - Graph database for relationships (ports 7474, 7687)

### Key Metadata Concepts

- **Entities**: Core objects (Dataset, Dashboard, Chart, User, etc.)
- **Aspects**: Metadata facets (Properties, Schema, Ownership, Tags, etc.)
- **URNs**: Unique identifiers (e.g., `urn:li:dataset:(urn:li:dataPlatform:mysql,db.table,PROD)`)
- **MCPs**: Metadata Change Proposals (format for ingesting metadata)

## Installation

```bash
npm install
```

This installs:
- `axios` - HTTP client for REST and GraphQL APIs
- `typescript` - TypeScript compiler
- `ts-node` - Run TypeScript directly
- Development tools (ESLint, Prettier)

## Running DataHub Locally

### Start DataHub

```bash
docker-compose up -d
```

This starts all required services. Initial startup takes 2-3 minutes.

### Check Service Health

```bash
docker-compose ps
```

All services should show "healthy" status. If any service is unhealthy, check logs:

```bash
docker-compose logs [service-name]
```

### Access DataHub UI

Open your browser to http://localhost:9002

Default credentials (if auth is enabled):
- Username: `datahub`
- Password: `datahub`

### Stop DataHub

```bash
docker-compose down
```

### Reset All Data

```bash
docker-compose down -v
docker-compose up -d
```

The `-v` flag removes all volumes (databases, indexes, etc.).

## Running Examples

### Basic Connection Test

```bash
npm start
```

Tests connectivity to both REST and GraphQL APIs.

### Dataset Ingestion

```bash
npm run ingest:dataset
```

Creates a dataset with:
- Properties (description, custom properties)
- Schema (fields with types and descriptions)
- Ownership information

View in UI: http://localhost:9002/dataset/urn:li:dataset:(urn:li:dataPlatform:mysql,my_database.user_table,PROD)

### Lineage Ingestion

```bash
npm run ingest:lineage
```

Creates lineage relationships between datasets showing data transformation flows.

### Tags and Glossary Terms

```bash
npm run ingest:tags
```

Adds:
- Global tags to datasets
- Glossary terms for business context
- Field-level tags for specific columns

### Search and Query

```bash
npm run query:search
```

Demonstrates:
- Full-text search across datasets
- Retrieving entity details
- Filtering search results by platform

## API Overview

### REST API (Recommended for Ingestion)

**Base URL**: `http://localhost:8080`

**Key Endpoints**:
- `GET /health` - Health check
- `POST /aspects?action=ingestProposal` - Ingest metadata
- `GET /entities/{urn}` - Get entity by URN

**Advantages**:
- Best for bulk ingestion
- Straightforward HTTP POST requests
- Good for programmatic metadata updates

**Example**:
```typescript
const client = new DataHubRestClient({
  gmsUrl: 'http://localhost:8080'
});

await client.ingestProposal({
  entityType: 'dataset',
  entityUrn: 'urn:li:dataset:(urn:li:dataPlatform:mysql,db.table,PROD)',
  changeType: 'UPSERT',
  aspectName: 'datasetProperties',
  aspect: {
    value: JSON.stringify({ description: 'My table' }),
    contentType: 'application/json'
  }
});
```

### GraphQL API (Recommended for Queries)

**Base URL**: `http://localhost:8080/api/graphql`

**Advantages**:
- Flexible queries with exact field selection
- Good for reading metadata
- Type-safe with GraphQL schema

**Limitations**:
- Not recommended for bulk ingestion
- Primarily designed for UI interactions

**Example**:
```typescript
const client = new DataHubGraphQLClient({
  graphqlUrl: 'http://localhost:8080/api/graphql'
});

const results = await client.search({
  type: 'DATASET',
  query: 'user',
  start: 0,
  count: 10
});
```

### API Comparison

| Feature | REST API | GraphQL API |
|---------|----------|-------------|
| Metadata Ingestion | ✅ Excellent | ⚠️ Limited |
| Bulk Operations | ✅ Yes | ❌ No |
| Search & Query | ⚠️ Basic | ✅ Excellent |
| Field Selection | ❌ No | ✅ Yes |
| Type Safety | ❌ No | ✅ Yes |
| Use Case | Ingestion | Queries |

## Code Structure

```
typescript-ingestion/
├── src/
│   ├── client/
│   │   ├── datahub-rest-client.ts      # REST API client
│   │   └── datahub-graphql-client.ts   # GraphQL API client
│   ├── utils/
│   │   └── urn-builder.ts              # URN construction helpers
│   ├── examples/
│   │   ├── ingest-dataset.ts           # Dataset ingestion example
│   │   ├── ingest-lineage.ts           # Lineage ingestion example
│   │   ├── ingest-tags.ts              # Tags/terms example
│   │   └── query-search.ts             # Search/query example
│   └── index.ts                        # Main entry point
├── docker-compose.yml                   # Local DataHub setup
├── package.json                         # NPM configuration
├── tsconfig.json                        # TypeScript configuration
└── .env.example                         # Environment template
```

## Common Use Cases

### 1. Ingest a Dataset from Your Database

```typescript
import { DataHubRestClient } from './client/datahub-rest-client';
import { makeDatasetUrn } from './utils/urn-builder';

const client = new DataHubRestClient();
const datasetUrn = makeDatasetUrn('postgres', 'public.users', 'PROD');

// Add properties
await client.ingestProposal({
  entityType: 'dataset',
  entityUrn: datasetUrn,
  changeType: 'UPSERT',
  aspectName: 'datasetProperties',
  aspect: {
    value: JSON.stringify({
      description: 'User accounts table',
      customProperties: {
        row_count: '10000',
        last_updated: new Date().toISOString()
      }
    }),
    contentType: 'application/json'
  }
});
```

### 2. Add Owners to a Dataset

```typescript
import { makeCorpUserUrn } from './utils/urn-builder';

const ownership = {
  owners: [
    {
      owner: makeCorpUserUrn('john.doe'),
      type: 'DATAOWNER'
    }
  ],
  lastModified: {
    time: Date.now(),
    actor: makeCorpUserUrn('datahub')
  }
};

await client.ingestProposal({
  entityType: 'dataset',
  entityUrn: datasetUrn,
  changeType: 'UPSERT',
  aspectName: 'ownership',
  aspect: {
    value: JSON.stringify(ownership),
    contentType: 'application/json'
  }
});
```

### 3. Create Dataset-to-Dataset Lineage

```typescript
const upstreamLineage = {
  upstreams: [
    {
      dataset: makeDatasetUrn('mysql', 'source_db.orders', 'PROD'),
      type: 'TRANSFORMED'
    },
    {
      dataset: makeDatasetUrn('mysql', 'source_db.customers', 'PROD'),
      type: 'TRANSFORMED'
    }
  ]
};

await client.ingestProposal({
  entityType: 'dataset',
  entityUrn: makeDatasetUrn('bigquery', 'analytics.customer_orders', 'PROD'),
  changeType: 'UPSERT',
  aspectName: 'upstreamLineage',
  aspect: {
    value: JSON.stringify(upstreamLineage),
    contentType: 'application/json'
  }
});
```

### 4. Search for Datasets by Tag

```typescript
import { DataHubGraphQLClient } from './client/datahub-graphql-client';

const client = new DataHubGraphQLClient();

const results = await client.search({
  type: 'DATASET',
  query: '*',
  start: 0,
  count: 20,
  filters: [
    {
      field: 'tags',
      values: ['PII']
    }
  ]
});
```

### 5. Integrate with Your ETL Pipeline

```typescript
// In your data pipeline (e.g., after loading data)
async function recordDatasetLoad(tableName: string, rowCount: number) {
  const client = new DataHubRestClient();
  const datasetUrn = makeDatasetUrn('snowflake', tableName, 'PROD');

  await client.ingestProposal({
    entityType: 'dataset',
    entityUrn: datasetUrn,
    changeType: 'UPSERT',
    aspectName: 'datasetProperties',
    aspect: {
      value: JSON.stringify({
        customProperties: {
          last_load_time: new Date().toISOString(),
          last_load_rows: rowCount.toString()
        }
      }),
      contentType: 'application/json'
    }
  });
}
```

## Troubleshooting

### Connection Errors

**Problem**: `Failed to connect to DataHub GMS`

**Solutions**:
1. Check if DataHub is running: `docker-compose ps`
2. Wait for all services to be healthy (can take 2-3 minutes)
3. Check GMS logs: `docker-compose logs datahub-gms`
4. Verify port 8080 is accessible: `curl http://localhost:8080/health`

### Entity Not Appearing in UI

**Problem**: Ingested metadata doesn't show in UI

**Solutions**:
1. Check Elasticsearch is healthy: `curl http://localhost:9200/_cluster/health`
2. Wait 10-30 seconds for indexing
3. Check MAE/MCE consumers are enabled in GMS
4. Verify the URN format is correct
5. Check GMS logs for errors

### Invalid Aspect JSON

**Problem**: `400 Bad Request` when ingesting

**Solutions**:
1. Validate JSON structure matches aspect schema
2. Check DataHub entity registry for valid aspect names
3. Use `JSON.stringify()` for aspect values
4. Ensure field names match exactly (case-sensitive)

### Memory Issues

**Problem**: Docker containers crashing or slow

**Solutions**:
1. Increase Docker memory limit (8GB minimum)
2. Reduce JVM heap sizes in docker-compose.yml
3. Use `docker-compose down -v` to clean up volumes
4. Monitor with: `docker stats`

## Additional Resources

### DataHub Documentation

- **Official Docs**: https://datahubproject.io/docs/
- **API Reference**: https://datahubproject.io/docs/api/
- **GraphQL Guide**: https://datahubproject.io/docs/api/graphql/getting-started
- **Metadata Model**: https://datahubproject.io/docs/metadata-modeling/metadata-model

### Example Repositories

- **Python Examples**: `metadata-ingestion/examples/library/` in DataHub repo
- **Java Examples**: `metadata-integration/java/examples/` in DataHub repo

### DataHub Source Code

- **Entity Registry**: `metadata-models/src/main/resources/entity-registry.yml`
- **Aspect Schemas**: `metadata-models/src/main/pegasus/` (PDL format)
- **GraphQL Schema**: `datahub-graphql-core/src/main/resources/`

### Community

- **Slack**: https://datahubspace.slack.com/
- **GitHub**: https://github.com/datahub-project/datahub
- **Demo**: https://demo.datahubproject.io/

## Development Tips

### Type Safety

For production use, consider generating TypeScript types from:
1. GraphQL schema introspection
2. Aspect JSON schemas

Tools like `graphql-code-generator` can help.

### Error Handling

Always wrap API calls in try-catch:

```typescript
try {
  await client.ingestProposal(proposal);
} catch (error) {
  console.error('Ingestion failed:', error);
  // Implement retry logic or alerting
}
```

### Rate Limiting

For bulk ingestion, implement batching and rate limiting:

```typescript
async function ingestBatch(proposals: MetadataChangeProposal[]) {
  const batchSize = 10;
  for (let i = 0; i < proposals.length; i += batchSize) {
    const batch = proposals.slice(i, i + batchSize);
    await Promise.all(batch.map(p => client.ingestProposal(p)));
    await new Promise(resolve => setTimeout(resolve, 100)); // Rate limit
  }
}
```

### Authentication

For DataHub Cloud or auth-enabled instances:

```typescript
const client = new DataHubRestClient({
  gmsUrl: 'https://your-instance.acryl.io/gms',
  token: process.env.DATAHUB_TOKEN
});
```

## License

Apache 2.0 (same as DataHub)
