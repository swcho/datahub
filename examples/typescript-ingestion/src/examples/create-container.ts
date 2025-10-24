/// <reference types="node" />

import { DataHubRestClient, MetadataChangeProposal } from '../client/datahub-rest-client';
import { makeCorpUserUrn } from '../utils/urn-builder';
import { DatabaseKey, makeContainerUrnFromKey } from '../utils/datahub-guid';

/**
 * Simple example: Create a container with basic properties
 * Equivalent to Python example: examples/library/create_container.py
 */
async function createSimpleContainer() {
  console.log('\n=== Creating Simple Container ===\n');

  const client = new DataHubRestClient();
  await client.testConnection();

  // Create container key (matches Python's DatabaseKey)
  const containerKey = new DatabaseKey('snowflake', 'my_database');
  const containerUrn = `urn:li:container:${containerKey.guid()}`;

  console.log(`Container URN: ${containerUrn}`);

  // Create container properties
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

  console.log('✓ Simple container created successfully\n');
}

/**
 * Advanced example: Create a container with full metadata
 */
async function createContainerWithMetadata() {
  console.log('\n=== Creating Container with Full Metadata ===\n');

  const client = new DataHubRestClient();
  await client.testConnection();

  // Create container key
  const containerKey = new DatabaseKey('snowflake', 'my_database', 'PROD');
  const containerUrn = `urn:li:container:${containerKey.guid()}`;

  console.log(`Container URN: ${containerUrn}`);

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
        description: 'Production Snowflake database for customer data',
        qualifiedName: 'snowflake.my_database',
        customProperties: {
          platform: 'snowflake',
          type: 'database',
          region: 'us-west-2',
          account: 'my_snowflake_account',
          created_at: new Date().toISOString(),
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
            source: {
              type: 'MANUAL',
            },
          },
          {
            owner: makeCorpUserUrn('john.doe'),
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
      }),
      contentType: 'application/json',
    },
  });

  // 3. Global Tags
  proposals.push({
    entityType: 'container',
    entityUrn: containerUrn,
    changeType: 'UPSERT',
    aspectName: 'globalTags',
    aspect: {
      value: JSON.stringify({
        tags: [
          {
            tag: 'urn:li:tag:Production',
          },
          {
            tag: 'urn:li:tag:CustomerData',
          },
          {
            tag: 'urn:li:tag:Snowflake',
          },
        ],
      }),
      contentType: 'application/json',
    },
  });

  // 4. Glossary Terms
  proposals.push({
    entityType: 'container',
    entityUrn: containerUrn,
    changeType: 'UPSERT',
    aspectName: 'glossaryTerms',
    aspect: {
      value: JSON.stringify({
        terms: [
          {
            urn: 'urn:li:glossaryTerm:CustomerData',
          },
          {
            urn: 'urn:li:glossaryTerm:Database',
          },
        ],
        auditStamp: {
          time: Date.now(),
          actor: makeCorpUserUrn('datahub'),
        },
      }),
      contentType: 'application/json',
    },
  });

  // 5. Domain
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

  // 6. Status (for soft delete/existence tracking)
  proposals.push({
    entityType: 'container',
    entityUrn: containerUrn,
    changeType: 'UPSERT',
    aspectName: 'status',
    aspect: {
      value: JSON.stringify({
        removed: false,
      }),
      contentType: 'application/json',
    },
  });

  // Batch ingest all proposals
  await client.batchIngestProposals(proposals);

  console.log('✓ Container with full metadata created successfully\n');
}

/**
 * Example: Create multiple containers
 */
async function createMultipleContainers() {
  console.log('\n=== Creating Multiple Containers ===\n');

  const client = new DataHubRestClient();
  await client.testConnection();

  const databases = [
    { platform: 'snowflake', name: 'analytics_db', displayName: 'Analytics Database' },
    { platform: 'snowflake', name: 'staging_db', displayName: 'Staging Database' },
    { platform: 'bigquery', name: 'data_warehouse', displayName: 'Data Warehouse' },
  ];

  const proposals: MetadataChangeProposal[] = [];

  for (const db of databases) {
    const containerKey = new DatabaseKey(db.platform, db.name);
    const containerUrn = `urn:li:container:${containerKey.guid()}`;

    console.log(`Creating container: ${db.displayName} (${containerUrn})`);

    proposals.push({
      entityType: 'container',
      entityUrn: containerUrn,
      changeType: 'UPSERT',
      aspectName: 'containerProperties',
      aspect: {
        value: JSON.stringify({
          name: db.displayName,
          description: `${db.platform} database: ${db.name}`,
          customProperties: {
            platform: db.platform,
            database: db.name,
          },
        }),
        contentType: 'application/json',
      },
    });
  }

  await client.batchIngestProposals(proposals);

  console.log(`\n✓ Created ${databases.length} containers successfully\n`);
}

/**
 * Example: Create nested containers (e.g., Database > Schema)
 */
async function createNestedContainers() {
  console.log('\n=== Creating Nested Containers ===\n');

  const client = new DataHubRestClient();
  await client.testConnection();

  // Parent container (Database)
  const dbKey = new DatabaseKey('snowflake', 'my_database');
  const dbContainerUrn = `urn:li:container:${dbKey.guid()}`;

  // Child container (Schema)
  const schemaContainerUrn = makeContainerUrnFromKey({
    platform: 'snowflake',
    database: 'my_database',
    schema: 'public',
  });

  const proposals: MetadataChangeProposal[] = [];

  // Create parent database container
  proposals.push({
    entityType: 'container',
    entityUrn: dbContainerUrn,
    changeType: 'UPSERT',
    aspectName: 'containerProperties',
    aspect: {
      value: JSON.stringify({
        name: 'MY_DATABASE',
        description: 'Parent database container',
      }),
      contentType: 'application/json',
    },
  });

  // Create child schema container
  proposals.push({
    entityType: 'container',
    entityUrn: schemaContainerUrn,
    changeType: 'UPSERT',
    aspectName: 'containerProperties',
    aspect: {
      value: JSON.stringify({
        name: 'PUBLIC',
        description: 'Public schema in MY_DATABASE',
        qualifiedName: 'my_database.public',
      }),
      contentType: 'application/json',
    },
  });

  // Add container relationship (schema belongs to database)
  proposals.push({
    entityType: 'container',
    entityUrn: schemaContainerUrn,
    changeType: 'UPSERT',
    aspectName: 'container',
    aspect: {
      value: JSON.stringify({
        container: dbContainerUrn,
      }),
      contentType: 'application/json',
    },
  });

  await client.batchIngestProposals(proposals);

  console.log('✓ Nested containers created successfully');
  console.log(`  Database: ${dbContainerUrn}`);
  console.log(`  Schema:   ${schemaContainerUrn}\n`);
}

// Main execution
async function main() {
  try {
    // Run examples
    await createSimpleContainer();
    await createContainerWithMetadata();
    await createMultipleContainers();
    await createNestedContainers();

    console.log('All examples completed successfully!');
  } catch (error) {
    console.error('Error running examples:', error);
    process.exit(1);
  }
}

// Run if called directly
if (require.main === module) {
  main();
}

export {
  createSimpleContainer,
  createContainerWithMetadata,
  createMultipleContainers,
  createNestedContainers,
};
