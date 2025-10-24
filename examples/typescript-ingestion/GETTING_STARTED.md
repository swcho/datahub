# Getting Started with DataHub TypeScript Ingestion

This guide will walk you through setting up DataHub locally and running your first metadata ingestion using TypeScript.

## Step 1: Prerequisites Check

Before starting, ensure you have:

```bash
# Check Node.js version (18+ required)
node --version

# Check Docker version
docker --version
docker-compose --version

# Check available memory (8GB+ recommended)
docker info | grep "Total Memory"
```

## Step 2: Start DataHub

Navigate to this directory and start DataHub:

```bash
cd examples/typescript-ingestion

# Start all DataHub services
docker-compose up -d

# This will start:
# - Zookeeper (port 2181)
# - Kafka (port 9092)
# - Schema Registry (port 8081)
# - Elasticsearch (port 9200)
# - MySQL (port 3306)
# - Neo4j (ports 7474, 7687)
# - DataHub GMS (port 8080)
# - DataHub Frontend (port 9002)
```

## Step 3: Wait for Services to Start

Initial startup takes 2-3 minutes. Check service health:

```bash
# View service status
docker-compose ps

# All services should show "healthy" status
# If any service is "starting", wait a bit longer

# Watch GMS logs (the main backend service)
docker-compose logs -f datahub-gms

# Look for this message:
# "Started GmsApplication in X seconds"
```

You can also check the health endpoint:

```bash
# Should return HTTP 200
curl http://localhost:8080/health
```

## Step 4: Access DataHub UI

Open your browser to http://localhost:9002

You should see the DataHub login page. If authentication is enabled, use:
- Username: `datahub`
- Password: `datahub`

Otherwise, you'll go directly to the home page.

## Step 5: Install Node.js Dependencies

In a new terminal (keep Docker running):

```bash
# Install all dependencies
npm install

# This installs:
# - axios (HTTP client)
# - typescript
# - ts-node
# - Other dev dependencies
```

## Step 6: Configure Environment

Copy the example environment file:

```bash
cp .env.example .env
```

The default values should work for local development:

```env
DATAHUB_GMS_URL=http://localhost:8080
DATAHUB_GRAPHQL_URL=http://localhost:8080/api/graphql
```

## Step 7: Test Connection

Run the basic connection test:

```bash
npm start
```

You should see:

```
DataHub TypeScript Ingestion Example

=== Testing REST API Connection ===
✓ Successfully connected to DataHub GMS

=== Testing GraphQL API Connection ===
✓ GraphQL API working - found 0 datasets in total

=== Available Example Scripts ===
...
```

If you see any errors, check the troubleshooting section below.

## Step 8: Run Your First Ingestion

Let's ingest a sample dataset:

```bash
npm run ingest:dataset
```

You should see output like:

```
✓ Successfully connected to DataHub GMS
✓ Successfully ingested datasetProperties for urn:li:dataset:...
✓ Successfully ingested schemaMetadata for urn:li:dataset:...
✓ Successfully ingested ownership for urn:li:dataset:...

✓ Successfully ingested dataset with properties, schema, and ownership!
View in DataHub UI: http://localhost:9002/dataset/...
```

## Step 9: View in DataHub UI

1. Copy the URL from the output
2. Paste it into your browser
3. You should see the dataset you just created with:
   - Description and custom properties
   - Schema with 5 fields (user_id, username, email, created_at, last_login)
   - Ownership information (2 owners)

Alternatively, search for "user_table" in the search bar.

## Step 10: Explore Other Examples

Try the other examples:

### Lineage
```bash
npm run ingest:lineage
```
This creates relationships between datasets showing data flow.

### Tags
```bash
npm run ingest:tags
```
This adds tags and glossary terms to datasets.

### Search
```bash
npm run query:search
```
This demonstrates searching and querying metadata via GraphQL.

## What's Next?

Now that you have DataHub running and can ingest metadata, try:

1. **Customize the Examples**: Edit files in `src/examples/` to match your data
2. **Add Your Own Data**: Create new ingestion scripts for your databases
3. **Integrate with Your Pipeline**: Use the clients in your ETL/ELT workflows
4. **Explore the UI**: Browse the DataHub UI to see all features

## Common Commands

```bash
# Start DataHub
docker-compose up -d

# Stop DataHub (keeps data)
docker-compose down

# Stop and remove all data
docker-compose down -v

# View logs for a specific service
docker-compose logs [service-name]

# Restart a service
docker-compose restart [service-name]

# Check service health
docker-compose ps

# Build TypeScript code
npm run build

# Run with development auto-reload
npm run dev
```

## Troubleshooting

### Services Won't Start

**Symptom**: Containers exit immediately or show "unhealthy"

**Solutions**:
1. Check Docker has enough memory (8GB minimum)
   ```bash
   # On Mac/Windows: Docker Desktop -> Settings -> Resources
   ```

2. Check logs for errors:
   ```bash
   docker-compose logs [service-name]
   ```

3. Clean start:
   ```bash
   docker-compose down -v
   docker-compose up -d
   ```

### Connection Refused Errors

**Symptom**: `ECONNREFUSED` when running npm scripts

**Solutions**:
1. Wait longer - services can take 2-3 minutes to fully start
2. Check GMS is healthy:
   ```bash
   curl http://localhost:8080/health
   ```
3. Check Docker services:
   ```bash
   docker-compose ps
   ```

### Port Already in Use

**Symptom**: `port is already allocated`

**Solutions**:
1. Check what's using the port:
   ```bash
   # On Mac/Linux
   lsof -i :8080

   # On Windows
   netstat -ano | findstr :8080
   ```

2. Either stop the other service or change the port in `docker-compose.yml`:
   ```yaml
   ports:
     - "8081:8080"  # Use 8081 instead of 8080
   ```

### Out of Memory

**Symptom**: Services crashing, slow performance

**Solutions**:
1. Increase Docker memory limit to 8GB or more
2. Reduce JVM heap sizes in `docker-compose.yml`
3. Close other applications

### Dataset Not Appearing

**Symptom**: Ingestion succeeds but dataset not in UI

**Solutions**:
1. Wait 10-30 seconds for Elasticsearch indexing
2. Hard refresh the browser (Ctrl+Shift+R or Cmd+Shift+R)
3. Check Elasticsearch is healthy:
   ```bash
   curl http://localhost:9200/_cluster/health
   ```
4. Check MAE consumer is running in GMS logs

## Learning Path

1. ✅ Start DataHub locally (you are here!)
2. ✅ Run example ingestion scripts
3. 📖 Read the [README.md](./README.md) for detailed API documentation
4. 📖 Study the code in `src/client/` to understand the API clients
5. 📖 Review `src/utils/urn-builder.ts` to learn about URN construction
6. 🔨 Modify examples to match your data sources
7. 🔨 Create custom ingestion scripts for your use case
8. 🔨 Integrate with your data pipelines
9. 📖 Explore official DataHub docs: https://datahubproject.io/docs/

## Need Help?

- **Documentation**: See [README.md](./README.md) for detailed API reference
- **DataHub Docs**: https://datahubproject.io/docs/
- **Slack Community**: https://datahubspace.slack.com/
- **GitHub Issues**: https://github.com/datahub-project/datahub/issues

Happy metadata ingesting! 🚀
