import { DataHubGraphQLClient } from '../client/datahub-graphql-client';

/**
 * Example: Search and query DataHub metadata using GraphQL
 *
 * This example demonstrates:
 * 1. Full-text search across datasets
 * 2. Retrieving specific entity details
 * 3. Filtering search results
 */
async function main() {
  const client = new DataHubGraphQLClient();

  console.log('=== Example 1: Search for datasets ===\n');

  const searchResults = await client.search({
    type: 'DATASET',
    query: 'user',
    start: 0,
    count: 10,
  });

  console.log(`Found ${searchResults.total} datasets matching "user"`);
  console.log(`Showing ${searchResults.count} results:\n`);

  searchResults.searchResults.forEach((result, index) => {
    console.log(`${index + 1}. ${result.entity.urn}`);
    if (result.entity.name) {
      console.log(`   Name: ${result.entity.name}`);
    }
    if (result.entity.platform) {
      console.log(`   Platform: ${result.entity.platform.name}`);
    }
    console.log('');
  });

  console.log('\n=== Example 2: Get detailed dataset information ===\n');

  if (searchResults.searchResults.length > 0) {
    const firstDatasetUrn = searchResults.searchResults[0].entity.urn;
    const dataset = await client.getDataset(firstDatasetUrn);

    console.log(`Dataset: ${dataset.name || dataset.urn}`);
    console.log(`Platform: ${dataset.platform?.name || 'N/A'}`);
    console.log(`Description: ${dataset.properties?.description || 'No description'}`);

    if (dataset.ownership?.owners?.length > 0) {
      console.log('\nOwners:');
      dataset.ownership.owners.forEach((owner: any) => {
        console.log(`  - ${owner.owner.username || owner.owner.urn} (${owner.type})`);
      });
    }

    if (dataset.tags?.tags?.length > 0) {
      console.log('\nTags:');
      dataset.tags.tags.forEach((tagAssoc: any) => {
        console.log(`  - ${tagAssoc.tag.name || tagAssoc.tag.urn}`);
      });
    }

    if (dataset.properties?.customProperties) {
      console.log('\nCustom Properties:');
      dataset.properties.customProperties.forEach((prop: any) => {
        console.log(`  - ${prop.key}: ${prop.value}`);
      });
    }
  }

  console.log('\n=== Example 3: Search with filters ===\n');

  const filteredResults = await client.search({
    type: 'DATASET',
    query: '*',
    start: 0,
    count: 5,
    filters: [
      {
        field: 'platform',
        values: ['mysql'],
      },
    ],
  });

  console.log(`Found ${filteredResults.total} MySQL datasets`);
  console.log(`Showing ${filteredResults.count} results:\n`);

  filteredResults.searchResults.forEach((result, index) => {
    console.log(`${index + 1}. ${result.entity.urn}`);
  });
}

main().catch((error) => {
  console.error('Error:', error);
  process.exit(1);
});
