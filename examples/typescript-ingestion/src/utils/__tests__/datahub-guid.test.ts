import { datahubGuid, DatabaseKey, SchemaKey, ProjectIdKey, makeContainerUrnFromKey } from '../datahub-guid';

describe('datahubGuid', () => {
  it('should generate consistent GUID for the same object', () => {
    const obj = { platform: 'snowflake', database: 'my_db' };
    const guid1 = datahubGuid(obj);
    const guid2 = datahubGuid(obj);

    expect(guid1).toBe(guid2);
    expect(guid1).toHaveLength(32); // MD5 hash is 32 characters
  });

  it('should generate different GUIDs for different objects', () => {
    const obj1 = { platform: 'snowflake', database: 'db1' };
    const obj2 = { platform: 'snowflake', database: 'db2' };

    const guid1 = datahubGuid(obj1);
    const guid2 = datahubGuid(obj2);

    expect(guid1).not.toBe(guid2);
  });

  it('should generate the same GUID regardless of key order', () => {
    const obj1 = { platform: 'snowflake', database: 'my_db', instance: 'PROD' };
    const obj2 = { database: 'my_db', instance: 'PROD', platform: 'snowflake' };

    const guid1 = datahubGuid(obj1);
    const guid2 = datahubGuid(obj2);

    expect(guid1).toBe(guid2);
  });

  it('should handle nested objects', () => {
    const obj = {
      platform: 'bigquery',
      project: {
        id: 'my-project',
        region: 'us-west1',
      },
    };

    const guid = datahubGuid(obj);
    expect(guid).toHaveLength(32);
  });

  it('should handle arrays', () => {
    const obj = {
      platform: 'kafka',
      topics: ['topic1', 'topic2', 'topic3'],
    };

    const guid = datahubGuid(obj);
    expect(guid).toHaveLength(32);
  });

  it('should handle objects with guid() method', () => {
    const dbKey = new DatabaseKey('snowflake', 'my_database');
    const guid = datahubGuid(dbKey);

    expect(guid).toHaveLength(32);
  });
});

describe('DatabaseKey', () => {
  it('should generate consistent GUID', () => {
    const key1 = new DatabaseKey('snowflake', 'my_database');
    const key2 = new DatabaseKey('snowflake', 'my_database');

    expect(key1.guid()).toBe(key2.guid());
  });

  it('should include instance in GUID', () => {
    const key1 = new DatabaseKey('snowflake', 'my_database', 'PROD');
    const key2 = new DatabaseKey('snowflake', 'my_database', 'DEV');

    expect(key1.guid()).not.toBe(key2.guid());
  });

  it('should default instance to PROD', () => {
    const key1 = new DatabaseKey('snowflake', 'my_database');
    const key2 = new DatabaseKey('snowflake', 'my_database', 'PROD');

    expect(key1.guid()).toBe(key2.guid());
  });

  it('should convert to dict correctly', () => {
    const key = new DatabaseKey('snowflake', 'my_database', 'PROD');
    const dict = key.toDict();

    expect(dict).toEqual({
      platform: 'snowflake',
      instance: 'PROD',
      database: 'my_database',
    });
  });
});

describe('SchemaKey', () => {
  it('should generate GUID for schema without database', () => {
    const key = new SchemaKey('postgres', 'public');
    const guid = key.guid();

    expect(guid).toHaveLength(32);
  });

  it('should generate GUID for schema with database', () => {
    const key = new SchemaKey('postgres', 'public', 'my_db');
    const guid = key.guid();

    expect(guid).toHaveLength(32);
  });

  it('should generate different GUIDs for schemas with and without database', () => {
    const key1 = new SchemaKey('postgres', 'public');
    const key2 = new SchemaKey('postgres', 'public', 'my_db');

    expect(key1.guid()).not.toBe(key2.guid());
  });

  it('should convert to dict correctly with database', () => {
    const key = new SchemaKey('postgres', 'public', 'my_db', 'PROD');
    const dict = key.toDict();

    expect(dict).toEqual({
      platform: 'postgres',
      instance: 'PROD',
      database: 'my_db',
      schema: 'public',
    });
  });

  it('should convert to dict correctly without database', () => {
    const key = new SchemaKey('postgres', 'public');
    const dict = key.toDict();

    expect(dict).toEqual({
      platform: 'postgres',
      instance: 'PROD',
      schema: 'public',
    });
  });
});

describe('ProjectIdKey', () => {
  it('should generate consistent GUID', () => {
    const key1 = new ProjectIdKey('bigquery', 'my-project');
    const key2 = new ProjectIdKey('bigquery', 'my-project');

    expect(key1.guid()).toBe(key2.guid());
  });

  it('should use project_id in dict', () => {
    const key = new ProjectIdKey('bigquery', 'my-project', 'PROD');
    const dict = key.toDict();

    expect(dict).toEqual({
      platform: 'bigquery',
      instance: 'PROD',
      project_id: 'my-project',
    });
  });
});

describe('makeContainerUrnFromKey', () => {
  it('should generate valid container URN', () => {
    const urn = makeContainerUrnFromKey({
      platform: 'snowflake',
      database: 'my_database',
    });

    expect(urn).toMatch(/^urn:li:container:[a-f0-9]{32}$/);
  });

  it('should generate same URN for same key', () => {
    const key = { platform: 'snowflake', database: 'my_database' };
    const urn1 = makeContainerUrnFromKey(key);
    const urn2 = makeContainerUrnFromKey(key);

    expect(urn1).toBe(urn2);
  });

  it('should work with DatabaseKey', () => {
    const dbKey = new DatabaseKey('snowflake', 'my_database');
    const urn = makeContainerUrnFromKey(dbKey);

    expect(urn).toMatch(/^urn:li:container:[a-f0-9]{32}$/);
  });
});
