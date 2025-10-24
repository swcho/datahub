import { DataHubRestClient } from '../client/datahub-rest-client';
import { makeDatasetUrn, makeCorpUserUrn } from '../utils/urn-builder';

/**
 * Example: Ingest a dataset with properties, schema, and ownership
 *
 * This example demonstrates:
 * 1. Creating dataset properties (description, custom properties)
 * 2. Defining schema with fields and their types
 * 3. Adding ownership information
 */
async function main() {
  const client = new DataHubRestClient();

  await client.testConnection();

  const datasetUrn = makeDatasetUrn('mysql', 'my_database.user_table', 'PROD');

  // 1. Ingest Dataset Properties
  const datasetProperties = {
    description: 'User profile information table',
    customProperties: {
      owner_team: 'data-engineering',
      data_classification: 'internal',
      retention_days: '365',
    },
  };

  await client.ingestProposal({
    entityType: 'dataset',
    entityUrn: datasetUrn,
    changeType: 'UPSERT',
    aspectName: 'datasetProperties',
    aspect: {
      value: JSON.stringify(datasetProperties),
      contentType: 'application/json',
    },
  });

  // 2. Ingest Schema Metadata
  const schemaMetadata = {
    schemaName: 'user_table',
    platform: 'urn:li:dataPlatform:mysql',
    version: 0,
    hash: '',
    platformSchema: {
      com.linkedin.schema.MySqlDDL: {
        tableSchema: 'CREATE TABLE user_table ...',
      },
    },
    fields: [
      {
        fieldPath: 'user_id',
        type: {
          type: {
            com.linkedin.schema.NumberType: {},
          },
        },
        nativeDataType: 'BIGINT',
        description: 'Unique identifier for the user',
        nullable: false,
        isPartOfKey: true,
      },
      {
        fieldPath: 'username',
        type: {
          type: {
            com.linkedin.schema.StringType: {},
          },
        },
        nativeDataType: 'VARCHAR(255)',
        description: 'Username for login',
        nullable: false,
      },
      {
        fieldPath: 'email',
        type: {
          type: {
            com.linkedin.schema.StringType: {},
          },
        },
        nativeDataType: 'VARCHAR(255)',
        description: 'User email address',
        nullable: false,
      },
      {
        fieldPath: 'created_at',
        type: {
          type: {
            com.linkedin.schema.TimeType: {},
          },
        },
        nativeDataType: 'TIMESTAMP',
        description: 'Account creation timestamp',
        nullable: false,
      },
      {
        fieldPath: 'last_login',
        type: {
          type: {
            com.linkedin.schema.TimeType: {},
          },
        },
        nativeDataType: 'TIMESTAMP',
        description: 'Last login timestamp',
        nullable: true,
      },
    ],
  };

  await client.ingestProposal({
    entityType: 'dataset',
    entityUrn: datasetUrn,
    changeType: 'UPSERT',
    aspectName: 'schemaMetadata',
    aspect: {
      value: JSON.stringify(schemaMetadata),
      contentType: 'application/json',
    },
  });

  // 3. Ingest Ownership
  const ownership = {
    owners: [
      {
        owner: makeCorpUserUrn('john.doe'),
        type: 'DATAOWNER',
        source: {
          type: 'MANUAL',
        },
      },
      {
        owner: makeCorpUserUrn('jane.smith'),
        type: 'TECHNICAL_OWNER',
        source: {
          type: 'MANUAL',
        },
      },
    ],
    lastModified: {
      time: Date.now(),
      actor: makeCorpUserUrn('datahub'),
    },
  };

  await client.ingestProposal({
    entityType: 'dataset',
    entityUrn: datasetUrn,
    changeType: 'UPSERT',
    aspectName: 'ownership',
    aspect: {
      value: JSON.stringify(ownership),
      contentType: 'application/json',
    },
  });

  console.log('\n✓ Successfully ingested dataset with properties, schema, and ownership!');
  console.log(`View in DataHub UI: http://localhost:9002/dataset/${encodeURIComponent(datasetUrn)}`);
}

main().catch((error) => {
  console.error('Error:', error);
  process.exit(1);
});
