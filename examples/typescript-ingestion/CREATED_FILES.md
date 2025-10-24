# TypeScript Container Creation - Created Files

This document summarizes the files created for implementing container creation in TypeScript, equivalent to the Python SDK example.

## Created Files

### 1. Core Implementation

#### `src/utils/datahub-guid.ts`
**Purpose**: TypeScript implementation of Python's `datahub_guid()` function from `mce_builder.py`

**Key Features**:
- `datahubGuid()` - Generates MD5 hash GUIDs from objects (matches Python's behavior)
- `DatabaseKey` class - Container key for database-level containers
- `SchemaKey` class - Container key for schema-level containers
- `ProjectIdKey` class - Container key for project-based platforms (e.g., BigQuery)
- `makeContainerUrnFromKey()` - Generates container URNs from keys

**Python Equivalent**:
- `metadata-ingestion/src/datahub/emitter/mce_builder.py` (lines 207-224)
- `metadata-ingestion/src/datahub/emitter/mcp_builder.py` (DatabaseKey, SchemaKey)

**Location**: `/Users/swcho/projects/swcho/datahub/examples/typescript-ingestion/src/utils/datahub-guid.ts`

---

#### `src/examples/create-container.ts`
**Purpose**: Complete examples of creating containers in TypeScript

**Examples Included**:
1. **Simple Container** - Basic container creation (matches Python example)
2. **Container with Full Metadata** - Ownership, tags, domains, glossary terms
3. **Multiple Containers** - Batch creation of containers
4. **Nested Containers** - Parent-child container hierarchy

**Python Equivalent**:
- `metadata-ingestion/examples/library/create_container.py`

**Location**: `/Users/swcho/projects/swcho/datahub/examples/typescript-ingestion/src/examples/create-container.ts`

---

### 2. Tests

#### `src/utils/__tests__/datahub-guid.test.ts`
**Purpose**: Unit tests for GUID generation functions

**Test Coverage**:
- GUID consistency and determinism
- Key order independence
- Nested objects and arrays
- DatabaseKey, SchemaKey, ProjectIdKey classes
- Container URN generation

**Location**: `/Users/swcho/projects/swcho/datahub/examples/typescript-ingestion/src/utils/__tests__/datahub-guid.test.ts`

---

### 3. Configuration

#### `jest.config.js`
**Purpose**: Jest testing framework configuration

**Location**: `/Users/swcho/projects/swcho/datahub/examples/typescript-ingestion/jest.config.js`

---

### 4. Documentation

#### `CONTAINER_EXAMPLE.md`
**Purpose**: Comprehensive guide for creating containers in TypeScript

**Sections**:
- Quick start guide
- Python vs TypeScript comparison
- Container URN generation
- Container key types (DatabaseKey, SchemaKey, ProjectIdKey)
- Complete examples with metadata
- Nested containers
- Available container aspects
- Testing instructions
- Troubleshooting guide

**Location**: `/Users/swcho/projects/swcho/datahub/examples/typescript-ingestion/CONTAINER_EXAMPLE.md`

---

## Modified Files

### `package.json`
**Changes**:
- Added `create:container` script to run container examples
- Added `test` and `test:watch` scripts for Jest
- Added Jest dependencies: `jest`, `@types/jest`, `ts-jest`

**Location**: `/Users/swcho/projects/swcho/datahub/examples/typescript-ingestion/package.json`

---

## Usage

### Install Dependencies
```bash
cd examples/typescript-ingestion
npm install
```

### Run Container Examples
```bash
# Run all container examples
npm run create:container

# Or run directly with ts-node
npx ts-node src/examples/create-container.ts
```

### Run Tests
```bash
# Run all tests
npm test

# Run tests in watch mode
npm run test:watch

# Run specific test file
npx jest src/utils/__tests__/datahub-guid.test.ts
```

---

## Python to TypeScript Equivalence

### Python SDK Approach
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

### TypeScript REST API Approach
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
    value: JSON.stringify({ name: 'MY_DATABASE' }),
    contentType: 'application/json',
  },
});
```

---

## Technical Implementation Details

### GUID Generation

The TypeScript `datahubGuid()` function exactly matches Python's `datahub_guid()`:

**Python**:
```python
def datahub_guid(obj: dict) -> str:
    json_key = json.dumps(
        obj,
        separators=(",", ":"),
        sort_keys=True,
        cls=_DatahubKeyJSONEncoder,
    )
    md5_hash = hashlib.md5(json_key.encode("utf-8"))
    return str(md5_hash.hexdigest())
```

**TypeScript**:
```typescript
export function datahubGuid(obj: Record<string, any>): string {
  const sortedObj = sortKeys(obj);
  const jsonKey = JSON.stringify(sortedObj);
  const md5Hash = crypto.createHash('md5')
    .update(jsonKey, 'utf-8')
    .digest('hex');
  return md5Hash;
}
```

**Key Implementation Details**:
1. Both sort object keys alphabetically
2. Both serialize to JSON without whitespace
3. Both generate MD5 hash from UTF-8 encoded JSON
4. Both return 32-character hexadecimal string

### Container Key Classes

Implemented to match Python's mcp_builder key classes:

| TypeScript Class | Python Equivalent | Purpose |
|-----------------|-------------------|---------|
| `DatabaseKey` | `datahub.emitter.mcp_builder.DatabaseKey` | Database containers |
| `SchemaKey` | `datahub.emitter.mcp_builder.SchemaKey` | Schema containers |
| `ProjectIdKey` | `datahub.emitter.mcp_builder.ProjectIdKey` | Project containers (BigQuery) |

---

## File Structure

```
examples/typescript-ingestion/
├── src/
│   ├── client/
│   │   ├── datahub-rest-client.ts       # Existing
│   │   └── datahub-graphql-client.ts    # Existing
│   ├── utils/
│   │   ├── urn-builder.ts               # Existing
│   │   ├── datahub-guid.ts              # NEW ✨
│   │   └── __tests__/
│   │       └── datahub-guid.test.ts     # NEW ✨
│   └── examples/
│       ├── ingest-dataset.ts            # Existing
│       ├── ingest-lineage.ts            # Existing
│       ├── ingest-tags.ts               # Existing
│       ├── query-search.ts              # Existing
│       └── create-container.ts          # NEW ✨
├── jest.config.js                       # NEW ✨
├── package.json                         # MODIFIED ✨
├── CONTAINER_EXAMPLE.md                 # NEW ✨
└── CREATED_FILES.md                     # NEW ✨ (this file)
```

---

## Integration with Existing Code

The new container creation functionality integrates seamlessly with existing TypeScript examples:

1. **Uses existing REST client**: `DataHubRestClient` from `src/client/datahub-rest-client.ts`
2. **Uses existing URN builders**: `makeCorpUserUrn()` from `src/utils/urn-builder.ts`
3. **Follows existing patterns**: Same proposal structure as dataset/lineage examples
4. **Maintains consistency**: Same coding style and TypeScript configuration

---

## Next Steps

To use this code:

1. **Ensure DataHub is running**:
   ```bash
   cd examples/typescript-ingestion
   docker-compose up -d
   ```

2. **Install dependencies**:
   ```bash
   npm install
   ```

3. **Run the examples**:
   ```bash
   npm run create:container
   ```

4. **Verify in DataHub UI**:
   - Open http://localhost:9002
   - Search for "MY_DATABASE"
   - View container hierarchy and metadata

5. **Run tests**:
   ```bash
   npm test
   ```

---

## References

- **Python container example**: `metadata-ingestion/examples/library/create_container.py`
- **Python mce_builder**: `metadata-ingestion/src/datahub/emitter/mce_builder.py`
- **Python mcp_builder**: `metadata-ingestion/src/datahub/emitter/mcp_builder.py`
- **Container tutorial**: `docs/api/tutorials/container.md`
- **TypeScript examples README**: `examples/typescript-ingestion/README.md`

---

## Summary

This implementation provides **feature parity** with the Python SDK for container creation:

✅ Container creation with basic properties
✅ GUID generation matching Python's algorithm
✅ Multiple container key types (Database, Schema, Project)
✅ Full metadata support (ownership, tags, domains)
✅ Nested container hierarchies
✅ Batch operations
✅ Comprehensive tests
✅ Complete documentation

The implementation uses DataHub's **REST API directly** since there is no official TypeScript SDK, providing a clean, type-safe interface for container management.
