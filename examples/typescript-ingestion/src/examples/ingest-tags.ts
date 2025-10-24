import { DataHubRestClient } from '../client/datahub-rest-client';
import { makeDatasetUrn, makeTagUrn } from '../utils/urn-builder';

/**
 * Example: Add tags and glossary terms to datasets
 *
 * This example demonstrates how to add tags and business glossary terms
 * to datasets for better organization and discovery.
 */
async function main() {
  const client = new DataHubRestClient();

  await client.testConnection();

  const datasetUrn = makeDatasetUrn('mysql', 'my_database.user_table', 'PROD');

  // 1. Add Global Tags
  const globalTags = {
    tags: [
      {
        tag: makeTagUrn('PII'),
        context: 'Manual tagging via API',
      },
      {
        tag: makeTagUrn('CustomerData'),
        context: 'Manual tagging via API',
      },
      {
        tag: makeTagUrn('Production'),
        context: 'Manual tagging via API',
      },
    ],
  };

  await client.ingestProposal({
    entityType: 'dataset',
    entityUrn: datasetUrn,
    changeType: 'UPSERT',
    aspectName: 'globalTags',
    aspect: {
      value: JSON.stringify(globalTags),
      contentType: 'application/json',
    },
  });

  // 2. Add Glossary Terms
  const glossaryTerms = {
    terms: [
      {
        urn: 'urn:li:glossaryTerm:UserData',
        context: 'Manual association via API',
      },
      {
        urn: 'urn:li:glossaryTerm:CustomerPII',
        context: 'Manual association via API',
      },
    ],
    auditStamp: {
      time: Date.now(),
      actor: 'urn:li:corpuser:datahub',
    },
  };

  await client.ingestProposal({
    entityType: 'dataset',
    entityUrn: datasetUrn,
    changeType: 'UPSERT',
    aspectName: 'glossaryTerms',
    aspect: {
      value: JSON.stringify(glossaryTerms),
      contentType: 'application/json',
    },
  });

  // 3. Add field-level tags (for specific columns)
  const editableSchemaMetadata = {
    editableSchemaFieldInfo: [
      {
        fieldPath: 'email',
        description: 'User email address - contains PII',
        globalTags: {
          tags: [
            {
              tag: makeTagUrn('PII'),
              context: 'Email field contains personally identifiable information',
            },
            {
              tag: makeTagUrn('Email'),
              context: 'Email data type',
            },
          ],
        },
      },
      {
        fieldPath: 'user_id',
        description: 'Unique user identifier',
        globalTags: {
          tags: [
            {
              tag: makeTagUrn('Identifier'),
              context: 'Primary key field',
            },
          ],
        },
      },
    ],
  };

  await client.ingestProposal({
    entityType: 'dataset',
    entityUrn: datasetUrn,
    changeType: 'UPSERT',
    aspectName: 'editableSchemaMetadata',
    aspect: {
      value: JSON.stringify(editableSchemaMetadata),
      contentType: 'application/json',
    },
  });

  console.log('\n✓ Successfully added tags and glossary terms!');
  console.log(`Dataset: ${datasetUrn}`);
  console.log(`View in DataHub UI: http://localhost:9002/dataset/${encodeURIComponent(datasetUrn)}`);
}

main().catch((error) => {
  console.error('Error:', error);
  process.exit(1);
});
