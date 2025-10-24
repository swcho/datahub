/**
 * Utility functions for building DataHub URNs (Unique Resource Names)
 *
 * DataHub URNs follow the pattern: urn:li:{entityType}:({key1},{key2},...,{keyN})
 */

/**
 * Build a dataset URN
 * @param platform - Data platform (e.g., 'mysql', 'bigquery', 'kafka', 'postgres')
 * @param name - Dataset name (e.g., 'database.schema.table' or 'project.dataset.table')
 * @param env - Environment (default: 'PROD', can also be 'DEV', 'TEST', 'STAGING')
 * @returns Dataset URN
 *
 * @example
 * makeDatasetUrn('mysql', 'my_database.my_table', 'PROD')
 * // Returns: 'urn:li:dataset:(urn:li:dataPlatform:mysql,my_database.my_table,PROD)'
 */
export function makeDatasetUrn(platform: string, name: string, env: string = 'PROD'): string {
  const platformUrn = `urn:li:dataPlatform:${platform}`;
  return `urn:li:dataset:(${platformUrn},${name},${env})`;
}

/**
 * Build a data platform URN
 * @param platform - Data platform name
 * @returns Data platform URN
 */
export function makeDataPlatformUrn(platform: string): string {
  return `urn:li:dataPlatform:${platform}`;
}

/**
 * Build a corp user URN
 * @param username - Username
 * @returns Corp user URN
 *
 * @example
 * makeCorpUserUrn('john.doe')
 * // Returns: 'urn:li:corpuser:john.doe'
 */
export function makeCorpUserUrn(username: string): string {
  return `urn:li:corpuser:${username}`;
}

/**
 * Build a tag URN
 * @param tagName - Tag name
 * @returns Tag URN
 *
 * @example
 * makeTagUrn('PII')
 * // Returns: 'urn:li:tag:PII'
 */
export function makeTagUrn(tagName: string): string {
  return `urn:li:tag:${tagName}`;
}

/**
 * Build a glossary term URN
 * @param termName - Glossary term name
 * @returns Glossary term URN
 */
export function makeGlossaryTermUrn(termName: string): string {
  return `urn:li:glossaryTerm:${termName}`;
}

/**
 * Build a domain URN
 * @param domainId - Domain ID
 * @returns Domain URN
 */
export function makeDomainUrn(domainId: string): string {
  return `urn:li:domain:${domainId}`;
}

/**
 * Build a dashboard URN
 * @param platform - Dashboard platform (e.g., 'looker', 'tableau')
 * @param dashboardId - Dashboard ID
 * @returns Dashboard URN
 */
export function makeDashboardUrn(platform: string, dashboardId: string): string {
  return `urn:li:dashboard:(${platform},${dashboardId})`;
}

/**
 * Build a chart URN
 * @param platform - Chart platform (e.g., 'looker', 'tableau')
 * @param chartId - Chart ID
 * @returns Chart URN
 */
export function makeChartUrn(platform: string, chartId: string): string {
  return `urn:li:chart:(${platform},${chartId})`;
}

/**
 * Build a data flow URN
 * @param orchestrator - Orchestrator name (e.g., 'airflow', 'nifi')
 * @param flowId - Flow ID
 * @param env - Environment (default: 'PROD')
 * @returns Data flow URN
 */
export function makeDataFlowUrn(orchestrator: string, flowId: string, env: string = 'PROD'): string {
  return `urn:li:dataFlow:(${orchestrator},${flowId},${env})`;
}

/**
 * Build a data job URN
 * @param orchestrator - Orchestrator name (e.g., 'airflow', 'nifi')
 * @param flowId - Flow ID
 * @param jobId - Job ID
 * @param env - Environment (default: 'PROD')
 * @returns Data job URN
 */
export function makeDataJobUrn(
  orchestrator: string,
  flowId: string,
  jobId: string,
  env: string = 'PROD'
): string {
  const flowUrn = makeDataFlowUrn(orchestrator, flowId, env);
  return `urn:li:dataJob:(${flowUrn},${jobId})`;
}

/**
 * Build a ML model URN
 * @param platform - ML platform (e.g., 'sagemaker', 'mlflow')
 * @param modelName - Model name
 * @param env - Environment (default: 'PROD')
 * @returns ML model URN
 */
export function makeMLModelUrn(platform: string, modelName: string, env: string = 'PROD'): string {
  const platformUrn = makeDataPlatformUrn(platform);
  return `urn:li:mlModel:(${platformUrn},${modelName},${env})`;
}
