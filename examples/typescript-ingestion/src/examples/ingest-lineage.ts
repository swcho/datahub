import { DataHubRestClient } from '../client/datahub-rest-client';
import { makeDatasetUrn } from '../utils/urn-builder';

/**
 * Example: Ingest dataset lineage
 *
 * This example demonstrates how to create upstream lineage relationships
 * between datasets, showing data transformation flows.
 */
async function main() {
  const client = new DataHubRestClient();

  await client.testConnection();

  // Define our datasets
  const sourceDataset1 = makeDatasetUrn('mysql', 'raw_database.orders', 'PROD');
  const sourceDataset2 = makeDatasetUrn('mysql', 'raw_database.customers', 'PROD');
  const transformedDataset = makeDatasetUrn('bigquery', 'analytics.customer_orders', 'PROD');

  // Create upstream lineage
  const upstreamLineage = {
    upstreams: [
      {
        dataset: sourceDataset1,
        type: 'TRANSFORMED',
        auditStamp: {
          time: Date.now(),
          actor: 'urn:li:corpuser:datahub',
        },
      },
      {
        dataset: sourceDataset2,
        type: 'TRANSFORMED',
        auditStamp: {
          time: Date.now(),
          actor: 'urn:li:corpuser:datahub',
        },
      },
    ],
  };

  await client.ingestProposal({
    entityType: 'dataset',
    entityUrn: transformedDataset,
    changeType: 'UPSERT',
    aspectName: 'upstreamLineage',
    aspect: {
      value: JSON.stringify(upstreamLineage),
      contentType: 'application/json',
    },
  });

  console.log('\n✓ Successfully ingested lineage!');
  console.log(`Upstream datasets:`);
  console.log(`  - ${sourceDataset1}`);
  console.log(`  - ${sourceDataset2}`);
  console.log(`Downstream dataset:`);
  console.log(`  - ${transformedDataset}`);
  console.log(
    `\nView in DataHub UI: http://localhost:9002/dataset/${encodeURIComponent(transformedDataset)}/Lineage`
  );
}

main().catch((error) => {
  console.error('Error:', error);
  process.exit(1);
});
