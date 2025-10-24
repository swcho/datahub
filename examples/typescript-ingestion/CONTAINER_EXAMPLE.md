# Creating Containers in TypeScript

This guide explains how to create DataHub containers using TypeScript, equivalent to the Python SDK's container creation functionality.

## Overview

Containers in DataHub represent organizational units like databases, schemas, or folders that group related datasets. This example shows how to create containers using the REST API, since there is no official TypeScript SDK.

## Quick Start

```bash
# Run the container creation example
npm run create:container
```

## Python vs TypeScript Comparison

### Python (using SDK)

```python
from datahub.emitter.mcp_builder import DatabaseKey
from datahub.sdk import Container, DataHubClient

client = DataHubClient.from_env()

container = Container(
    container_key=DatabaseKey(platform="snowflake", database="my_database"),
    display_name="MY_DATABASE",
)

client.entities.upsert(container)
```

### TypeScript (using REST API)

```typescript
import { DataHubRestClient } from './client/datahub-rest-client';
import { DatabaseKey } from './utils/datahub-guid';

const client = new DataHubRestClient();

const containerKey = new DatabaseKey('snowflake', 'my_database');
const containerUrn = `urn:li:container:${containerKey.guid()}`;

await client.ingestProposal({
  entityType: 'container',
  entityUrn: containerUrn,
  changeType: 'UPSERT',
  aspectName: 'containerProperties',
  aspect: {
    value: JSON.stringify({
      name: 'MY_DATABASE',
    }),
    contentType: 'application/json',
  },
});
```

## Understanding Container URNs

Container URNs are generated using a GUID (MD5 hash) of the container key:

```typescript
import { datahubGuid, DatabaseKey } from './utils/datahub-guid';

// Method 1: Using DatabaseKey class
const dbKey = new DatabaseKey('snowflake', 'my_database');
const guid = dbKey.guid();
const urn = `urn:li:container:${guid}`;

// Method 2: Using datahubGuid function directly
const guid2 = datahubGuid({
  platform: 'snowflake',
  instance: 'PROD',
  database: 'my_database',
});
const urn2 = `urn:li:container:${guid2}`;

// Method 3: Using makeContainerUrnFromKey
import { makeContainerUrnFromKey } from './utils/datahub-guid';
const urn3 = makeContainerUrnFromKey({
  platform: 'snowflake',
  database: 'my_database',
});
```

## Container Key Types

### DatabaseKey

For database-level containers:

```typescript
const dbKey = new DatabaseKey(
  'snowflake',      // platform
  'my_database',    // database name
  'PROD'            // instance (optional, defaults to 'PROD')
);
```

### SchemaKey

For schema-level containers:

```typescript
const schemaKey = new SchemaKey(
  'postgres',       // platform
  'public',         // schema name
  'my_db',          // database name (optional)
  'PROD'            // instance (optional, defaults to 'PROD')
);
```

### ProjectIdKey

For project-based platforms like BigQuery:

```typescript
const projectKey = new ProjectIdKey(
  'bigquery',       // platform
  'my-project',     // project ID
  'PROD'            // instance (optional, defaults to 'PROD')
);
```

## Complete Example with Metadata

```typescript
import { DataHubRestClient, MetadataChangeProposal } from './client/datahub-rest-client';
import { DatabaseKey } from './utils/datahub-guid';
import { makeCorpUserUrn } from './utils/urn-builder';

async function createFullContainer() {
  const client = new DataHubRestClient();

  const containerKey = new DatabaseKey('snowflake', 'my_database');
  const containerUrn = `urn:li:container:${containerKey.guid()}`;

  const proposals: MetadataChangeProposal[] = [];

  // 1. Container Properties
  proposals.push({
    entityType: 'container',
    entityUrn: containerUrn,
    changeType: 'UPSERT',
    aspectName: 'containerProperties',
    aspect: {
      value: JSON.stringify({
        name: 'MY_DATABASE',
        description: 'Production Snowflake database',
        qualifiedName: 'snowflake.my_database',
        customProperties: {
          platform: 'snowflake',
          region: 'us-west-2',
        },
      }),
      contentType: 'application/json',
    },
  });

  // 2. Ownership
  proposals.push({
    entityType: 'container',
    entityUrn: containerUrn,
    changeType: 'UPSERT',
    aspectName: 'ownership',
    aspect: {
      value: JSON.stringify({
        owners: [
          {
            owner: makeCorpUserUrn('data-admin'),
            type: 'DATAOWNER',
            source: { type: 'MANUAL' },
          },
        ],
        lastModified: {
          time: Date.now(),
          actor: makeCorpUserUrn('datahub'),
        },
      }),
      contentType: 'application/json',
    },
  });

  // 3. Tags
  proposals.push({
    entityType: 'container',
    entityUrn: containerUrn,
    changeType: 'UPSERT',
    aspectName: 'globalTags',
    aspect: {
      value: JSON.stringify({
        tags: [
          { tag: 'urn:li:tag:Production' },
          { tag: 'urn:li:tag:CustomerData' },
        ],
      }),
      contentType: 'application/json',
    },
  });

  // 4. Domain
  proposals.push({
    entityType: 'container',
    entityUrn: containerUrn,
    changeType: 'UPSERT',
    aspectName: 'domains',
    aspect: {
      value: JSON.stringify({
        domains: ['urn:li:domain:marketing'],
      }),
      contentType: 'application/json',
    },
  });

  // Batch ingest all proposals
  await client.batchIngestProposals(proposals);

  console.log(`Container created: ${containerUrn}`);
}
```

## Nested Containers

Create parent-child container relationships:

```typescript
async function createNestedContainers() {
  const client = new DataHubRestClient();

  // Parent: Database
  const dbKey = new DatabaseKey('snowflake', 'my_database');
  const dbUrn = `urn:li:container:${dbKey.guid()}`;

  // Child: Schema
  const schemaKey = new SchemaKey('snowflake', 'public', 'my_database');
  const schemaUrn = `urn:li:container:${schemaKey.guid()}`;

  const proposals = [];

  // Create database container
  proposals.push({
    entityType: 'container',
    entityUrn: dbUrn,
    changeType: 'UPSERT',
    aspectName: 'containerProperties',
    aspect: {
      value: JSON.stringify({ name: 'MY_DATABASE' }),
      contentType: 'application/json',
    },
  });

  // Create schema container
  proposals.push({
    entityType: 'container',
    entityUrn: schemaUrn,
    changeType: 'UPSERT',
    aspectName: 'containerProperties',
    aspect: {
      value: JSON.stringify({ name: 'PUBLIC' }),
      contentType: 'application/json',
    },
  });

  // Link schema to database
  proposals.push({
    entityType: 'container',
    entityUrn: schemaUrn,
    changeType: 'UPSERT',
    aspectName: 'container',
    aspect: {
      value: JSON.stringify({ container: dbUrn }),
      contentType: 'application/json',
    },
  });

  await client.batchIngestProposals(proposals);
}
```

## Container Aspects

Available aspects for containers:

| Aspect Name | Description | Required |
|-------------|-------------|----------|
| `containerProperties` | Basic properties (name, description) | Yes |
| `ownership` | Owner information | No |
| `globalTags` | Tags attached to the container | No |
| `glossaryTerms` | Business glossary terms | No |
| `domains` | Domain associations | No |
| `container` | Parent container (for nesting) | No |
| `status` | Soft delete status | No |

## The datahubGuid Function

The `datahubGuid()` function is a TypeScript implementation of Python's `datahub_guid()` function from `mce_builder.py`:

```typescript
// Python equivalent
def datahub_guid(obj: dict) -> str:
    json_key = json.dumps(
        obj,
        separators=(",", ":"),
        sort_keys=True,
        cls=_DatahubKeyJSONEncoder,
    )
    md5_hash = hashlib.md5(json_key.encode("utf-8"))
    return str(md5_hash.hexdigest())

// TypeScript implementation
export function datahubGuid(obj: Record<string, any>): string {
  const sortedObj = sortKeys(obj);
  const jsonKey = JSON.stringify(sortedObj);
  const md5Hash = crypto.createHash('md5')
    .update(jsonKey, 'utf-8')
    .digest('hex');
  return md5Hash;
}
```

**Key features:**
- Generates consistent MD5 hashes for the same input
- Sorts object keys alphabetically (order-independent)
- Handles nested objects and arrays
- Supports objects with `guid()` methods

## Testing

Run tests to verify GUID generation:

```bash
npm test
```

Test file: `src/utils/__tests__/datahub-guid.test.ts`

## Examples Included

The `src/examples/create-container.ts` file includes:

1. **Simple Container** - Basic container with minimal properties
2. **Container with Metadata** - Full metadata including ownership, tags, domains
3. **Multiple Containers** - Batch creation of multiple containers
4. **Nested Containers** - Parent-child container relationships

## File Structure

```
src/
├── client/
│   └── datahub-rest-client.ts      # REST API client
├── utils/
│   ├── datahub-guid.ts              # GUID generation (Python equivalent)
│   ├── urn-builder.ts               # URN utilities
│   └── __tests__/
│       └── datahub-guid.test.ts     # GUID tests
└── examples/
    └── create-container.ts          # Container examples
```

## References

- **Python SDK Container Example**: `metadata-ingestion/examples/library/create_container.py`
- **Python mce_builder**: `metadata-ingestion/src/datahub/emitter/mce_builder.py` (lines 215-224)
- **Container Documentation**: `docs/api/tutorials/container.md`
- **DataHub REST API**: http://localhost:8080/openapi/v3/ui/

## Common Issues

### Issue: Container not appearing in UI

**Solution**: Make sure you've set the `status` aspect:

```typescript
await client.ingestProposal({
  entityType: 'container',
  entityUrn: containerUrn,
  changeType: 'UPSERT',
  aspectName: 'status',
  aspect: {
    value: JSON.stringify({ removed: false }),
    contentType: 'application/json',
  },
});
```

### Issue: GUID mismatch between Python and TypeScript

**Solution**: Ensure the object keys and structure are identical:

```typescript
// Must match Python's DatabaseKey structure exactly
const guid = datahubGuid({
  platform: 'snowflake',
  instance: 'PROD',      // Must include instance
  database: 'my_db',
});
```

### Issue: Container hierarchy not showing

**Solution**: Use the `container` aspect to link child to parent:

```typescript
await client.ingestProposal({
  entityType: 'container',
  entityUrn: childContainerUrn,
  changeType: 'UPSERT',
  aspectName: 'container',
  aspect: {
    value: JSON.stringify({ container: parentContainerUrn }),
    contentType: 'application/json',
  },
});
```

## Additional Resources

- [DataHub Metadata Model](https://datahubproject.io/docs/metadata-modeling/metadata-model)
- [Container Entity Documentation](https://datahubproject.io/docs/generated/metamodel/entities/container)
- [REST API Reference](http://localhost:8080/openapi/v3/ui/)
