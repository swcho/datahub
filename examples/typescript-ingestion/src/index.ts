import { DataHubRestClient } from './client/datahub-rest-client';
import { DataHubGraphQLClient } from './client/datahub-graphql-client';

/**
 * DataHub TypeScript Ingestion Example
 *
 * This is a simple example showing how to use the DataHub clients.
 * For more detailed examples, see the src/examples/ directory.
 */
async function main() {
  console.log('DataHub TypeScript Ingestion Example\n');

  console.log('=== Testing REST API Connection ===');
  const restClient = new DataHubRestClient();
  await restClient.testConnection();

  console.log('\n=== Testing GraphQL API Connection ===');
  const graphqlClient = new DataHubGraphQLClient();
  const searchResults = await graphqlClient.search({
    type: 'DATASET',
    query: '*',
    start: 0,
    count: 1,
  });
  console.log(`✓ GraphQL API working - found ${searchResults.total} datasets in total`);

  console.log('\n=== Available Example Scripts ===');
  console.log('Run these commands to see specific examples:');
  console.log('  npm run ingest:dataset  - Ingest a dataset with schema and properties');
  console.log('  npm run ingest:lineage  - Ingest lineage relationships');
  console.log('  npm run ingest:tags     - Add tags and glossary terms');
  console.log('  npm run query:search    - Search and query metadata');
  console.log('\nFor more information, see the README.md file.');
}

main().catch((error) => {
  console.error('Error:', error);
  process.exit(1);
});
