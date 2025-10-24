import axios, { AxiosInstance, AxiosError } from 'axios';
import * as dotenv from 'dotenv';

dotenv.config();

export interface DataHubConfig {
  gmsUrl: string;
  token?: string;
  extraHeaders?: Record<string, string>;
}

export interface MetadataChangeProposal {
  entityType: string;
  entityUrn: string;
  changeType: 'UPSERT' | 'CREATE' | 'UPDATE' | 'DELETE' | 'PATCH';
  aspectName: string;
  aspect: {
    value: string;
    contentType: 'application/json';
  };
}

export interface IngestProposalRequest {
  proposal: MetadataChangeProposal;
}

export class DataHubRestClient {
  private client: AxiosInstance;
  private config: DataHubConfig;

  constructor(config?: Partial<DataHubConfig>) {
    this.config = {
      gmsUrl: config?.gmsUrl || process.env.DATAHUB_GMS_URL || 'http://localhost:8080',
      token: config?.token || process.env.DATAHUB_TOKEN,
      extraHeaders: config?.extraHeaders || {},
    };

    this.client = axios.create({
      baseURL: this.config.gmsUrl,
      headers: {
        'Content-Type': 'application/json',
        ...(this.config.token ? { Authorization: `Bearer ${this.config.token}` } : {}),
        ...this.config.extraHeaders,
      },
    });
  }

  async testConnection(): Promise<boolean> {
    try {
      const response = await this.client.get('/health');
      console.log('✓ Successfully connected to DataHub GMS');
      return response.status === 200;
    } catch (error) {
      console.error('✗ Failed to connect to DataHub GMS:', this.getErrorMessage(error));
      throw error;
    }
  }

  async ingestProposal(proposal: MetadataChangeProposal): Promise<string> {
    try {
      const response = await this.client.post('/aspects?action=ingestProposal', {
        proposal,
      });
      console.log(`✓ Successfully ingested ${proposal.aspectName} for ${proposal.entityUrn}`);
      return response.data;
    } catch (error) {
      console.error(`✗ Failed to ingest proposal:`, this.getErrorMessage(error));
      throw error;
    }
  }

  async batchIngestProposals(proposals: MetadataChangeProposal[]): Promise<void> {
    try {
      const promises = proposals.map((proposal) => this.ingestProposal(proposal));
      await Promise.all(promises);
      console.log(`✓ Successfully ingested ${proposals.length} proposals`);
    } catch (error) {
      console.error('✗ Failed to batch ingest proposals:', this.getErrorMessage(error));
      throw error;
    }
  }

  async getEntity(urn: string, aspects?: string[]): Promise<any> {
    try {
      const aspectsParam = aspects ? `&aspects=${aspects.join(',')}` : '';
      const response = await this.client.get(`/entities/${encodeURIComponent(urn)}?${aspectsParam}`);
      return response.data;
    } catch (error) {
      console.error(`✗ Failed to get entity ${urn}:`, this.getErrorMessage(error));
      throw error;
    }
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
