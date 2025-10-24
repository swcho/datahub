import * as crypto from 'crypto';

/**
 * Interface for objects that can generate their own GUID
 * Equivalent to Python objects with a guid() method
 */
export interface DatahubKeyObject {
  guid(): string;
}

/**
 * Recursively sort object keys to ensure consistent JSON serialization
 * This matches Python's json.dumps(sort_keys=True) behavior
 *
 * @param obj - Object to sort
 * @returns Object with sorted keys, or the original value if not an object
 */
function sortKeys(obj: any): any {
  if (obj === null || obj === undefined) {
    return obj;
  }

  // Handle objects with guid() method (like Python's _DatahubKeyJSONEncoder)
  if (typeof obj === 'object' && 'guid' in obj && typeof obj.guid === 'function') {
    return obj.guid();
  }

  // Handle primitive types
  if (typeof obj !== 'object') {
    return obj;
  }

  // Handle arrays
  if (Array.isArray(obj)) {
    return obj.map(sortKeys);
  }

  // Handle objects - sort keys alphabetically
  const sorted: Record<string, any> = {};
  Object.keys(obj)
    .sort()
    .forEach(key => {
      sorted[key] = sortKeys(obj[key]);
    });

  return sorted;
}

/**
 * Generate a DataHub GUID from an object
 * This is a TypeScript implementation of Python's datahub_guid() function
 *
 * The function:
 * 1. Serializes the object to JSON with sorted keys and no whitespace
 * 2. Handles objects with guid() methods (calls them during serialization)
 * 3. Generates an MD5 hash of the JSON string
 * 4. Returns the hash as a hexadecimal string
 *
 * @param obj - Object to generate GUID from
 * @returns MD5 hash string (32-character hexadecimal)
 *
 * @example
 * ```typescript
 * const guid = datahubGuid({ platform: 'snowflake', database: 'my_db' });
 * // Returns: "a1b2c3d4e5f6a7b8c9d0e1f2a3b4c5d6"
 * ```
 *
 * @example
 * ```typescript
 * class DatabaseKey {
 *   constructor(public platform: string, public database: string) {}
 *   guid(): string {
 *     return datahubGuid({ platform: this.platform, database: this.database });
 *   }
 * }
 *
 * const key = new DatabaseKey('snowflake', 'my_database');
 * const guid = datahubGuid(key);
 * ```
 */
export function datahubGuid(obj: Record<string, any> | DatahubKeyObject): string {
  // Sort keys recursively to match Python's sort_keys=True
  const sortedObj = sortKeys(obj);

  // Serialize to JSON with no whitespace (matches Python's separators=(",", ":"))
  const jsonKey = JSON.stringify(sortedObj);

  // Generate MD5 hash (matches Python's hashlib.md5)
  const md5Hash = crypto.createHash('md5')
    .update(jsonKey, 'utf-8')
    .digest('hex');

  return md5Hash;
}

/**
 * Generate a container URN from a container key
 * Matches Python's make_container_urn() function
 *
 * @param containerKey - Object containing platform and container ID
 * @returns Container URN
 *
 * @example
 * ```typescript
 * const urn = makeContainerUrnFromKey({ platform: 'snowflake', database: 'my_db' });
 * // Returns: "urn:li:container:a1b2c3d4e5f6a7b8c9d0e1f2a3b4c5d6"
 * ```
 */
export function makeContainerUrnFromKey(containerKey: Record<string, any>): string {
  const guid = datahubGuid(containerKey);
  return `urn:li:container:${guid}`;
}

/**
 * DatabaseKey class to match Python's DatabaseKey from mcp_builder
 */
export class DatabaseKey implements DatahubKeyObject {
  constructor(
    public platform: string,
    public database: string,
    public instance?: string
  ) {}

  guid(): string {
    const keyObj: Record<string, any> = {
      platform: this.platform,
      instance: this.instance || 'PROD',
      database: this.database,
    };
    return datahubGuid(keyObj);
  }

  toDict(): Record<string, any> {
    return {
      platform: this.platform,
      instance: this.instance || 'PROD',
      database: this.database,
    };
  }
}

/**
 * SchemaKey class to match Python's SchemaKey from mcp_builder
 */
export class SchemaKey implements DatahubKeyObject {
  constructor(
    public platform: string,
    public schema: string,
    public database?: string,
    public instance?: string
  ) {}

  guid(): string {
    const keyObj: Record<string, any> = {
      platform: this.platform,
      instance: this.instance || 'PROD',
    };

    if (this.database) {
      keyObj.database = this.database;
    }

    keyObj.schema = this.schema;

    return datahubGuid(keyObj);
  }

  toDict(): Record<string, any> {
    const result: Record<string, any> = {
      platform: this.platform,
      instance: this.instance || 'PROD',
      schema: this.schema,
    };

    if (this.database) {
      result.database = this.database;
    }

    return result;
  }
}

/**
 * ProjectIdKey class for platforms like BigQuery
 */
export class ProjectIdKey implements DatahubKeyObject {
  constructor(
    public platform: string,
    public projectId: string,
    public instance?: string
  ) {}

  guid(): string {
    const keyObj: Record<string, any> = {
      platform: this.platform,
      instance: this.instance || 'PROD',
      project_id: this.projectId,
    };
    return datahubGuid(keyObj);
  }

  toDict(): Record<string, any> {
    return {
      platform: this.platform,
      instance: this.instance || 'PROD',
      project_id: this.projectId,
    };
  }
}
