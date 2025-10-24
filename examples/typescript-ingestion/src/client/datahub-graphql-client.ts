import axios, { AxiosInstance, AxiosError } from 'axios';
import * as dotenv from 'dotenv';

dotenv.config();

export interface GraphQLConfig {
  graphqlUrl: string;
  token?: string;
  extraHeaders?: Record<string, string>;
}

export interface GraphQLResponse<T = any> {
  data?: T;
  errors?: Array<{
    message: string;
    locations?: Array<{ line: number; column: number }>;
    path?: string[];
    extensions?: {
      code: number;
      type: string;
      classification: string;
    };
  }>;
}

export interface SearchInput {
  type: string;
  query: string;
  start?: number;
  count?: number;
  filters?: Array<{
    field: string;
    values: string[];
  }>;
}

export interface SearchResult {
  start: number;
  count: number;
  total: number;
  searchResults: Array<{
    entity: {
      urn: string;
      type: string;
      [key: string]: any;
    };
  }>;
}

export class DataHubGraphQLClient {
  private client: AxiosInstance;
  private config: GraphQLConfig;

  constructor(config?: Partial<GraphQLConfig>) {
    this.config = {
      graphqlUrl: config?.graphqlUrl || process.env.DATAHUB_GRAPHQL_URL || 'http://localhost:8080/api/graphql',
      token: config?.token || process.env.DATAHUB_TOKEN,
      extraHeaders: config?.extraHeaders || {},
    };

    this.client = axios.create({
      baseURL: this.config.graphqlUrl,
      headers: {
        'Content-Type': 'application/json',
        ...(this.config.token ? { Authorization: `Bearer ${this.config.token}` } : {}),
        ...this.config.extraHeaders,
      },
    });
  }

  async query<T = any>(query: string, variables?: Record<string, any>): Promise<GraphQLResponse<T>> {
    try {
      const response = await this.client.post<GraphQLResponse<T>>('', {
        query,
        variables,
      });

      if (response.data.errors) {
        console.error('GraphQL Errors:', JSON.stringify(response.data.errors, null, 2));
      }

      return response.data;
    } catch (error) {
      console.error('GraphQL Request Failed:', this.getErrorMessage(error));
      throw error;
    }
  }

  async search(input: SearchInput): Promise<SearchResult> {
    const query = `
      query Search($input: SearchInput!) {
        search(input: $input) {
          start
          count
          total
          searchResults {
            entity {
              urn
              type
              ... on Dataset {
                name
                properties {
                  name
                  description
                }
                platform {
                  name
                }
              }
            }
          }
        }
      }
    `;

    const response = await this.query<{ search: SearchResult }>(query, { input });

    if (response.errors) {
      throw new Error(`Search failed: ${response.errors[0]?.message}`);
    }

    return response.data!.search;
  }

  async getDataset(urn: string): Promise<any> {
    const query = `
      query GetDataset($urn: String!) {
        dataset(urn: $urn) {
          urn
          name
          type
          platform {
            name
          }
          properties {
            name
            description
            customProperties {
              key
              value
            }
          }
          ownership {
            owners {
              owner {
                ... on CorpUser {
                  urn
                  username
                }
              }
              type
            }
          }
          tags {
            tags {
              tag {
                urn
                name
              }
            }
          }
        }
      }
    `;

    const response = await this.query<{ dataset: any }>(query, { urn });

    if (response.errors) {
      throw new Error(`Failed to get dataset: ${response.errors[0]?.message}`);
    }

    return response.data!.dataset;
  }

  async addTags(resourceUrn: string, tagUrns: string[]): Promise<boolean> {
    const mutation = `
      mutation AddTags($input: TagAssociationInput!) {
        addTags(input: $input)
      }
    `;

    const response = await this.query<{ addTags: boolean }>(mutation, {
      input: {
        resourceUrn,
        tagUrns,
      },
    });

    if (response.errors) {
      throw new Error(`Failed to add tags: ${response.errors[0]?.message}`);
    }

    return response.data!.addTags;
  }

  private getErrorMessage(error: unknown): string {
    if (axios.isAxiosError(error)) {
      const axiosError = error as AxiosError;
      if (axiosError.response) {
        return `${axiosError.response.status} - ${JSON.stringify(axiosError.response.data)}`;
      } else if (axiosError.request) {
        return 'No response received from server';
      }
    }
    return error instanceof Error ? error.message : 'Unknown error';
  }
}
