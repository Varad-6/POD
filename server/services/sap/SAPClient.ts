/**
 * SAP S/4HANA OData v2 Client
 * Connects via SAP BTP Destination Service or direct environment variables.
 * Read-Only mode: Safe for production.
 */

export interface SAPClientConfig {
  baseUrl: string;
  client: string;
  username?: string;
  password?: string;
  destinationName?: string;
}

export class SAPClient {
  private config: SAPClientConfig;

  constructor() {
    this.config = this.loadConfig();
  }

  private loadConfig(): SAPClientConfig {
    return {
      baseUrl: process.env.SAP_HOST || process.env.VITE_SAP_S21_BASE_URL || 'http://192.168.1.55:8000',
      client: process.env.SAP_CLIENT || process.env.VITE_SAP_S21_CLIENT || '200',
      username: process.env.SAP_USER || process.env.VITE_SAP_S21_USERNAME || 'INT_VARAD',
      password: process.env.SAP_PASSWORD || process.env.VITE_SAP_S21_PASSWORD || 'Password@123',
      destinationName: process.env.SAP_DESTINATION || 'S4H_ONPREM',
    };
  }

  public isConfigured(): boolean {
    const cfg = this.loadConfig();
    return Boolean(cfg.baseUrl && cfg.baseUrl.startsWith('http'));
  }

  /**
   * Pings the SAP system and returns real-time connection telemetry.
   */
  async checkHealth(): Promise<{ status: 'CONNECTED' | 'DISCONNECTED'; host: string; destination: string; client: string; responseTimeMs: number; error?: string }> {
    const start = Date.now();
    try {
      await this.get('/sap/opu/odata/sap/API_SALES_ORDER_SRV/A_SalesOrder', { '$top': '1' });
      return {
        status: 'CONNECTED',
        host: this.config.baseUrl,
        destination: this.config.destinationName || 'S4H_ONPREM',
        client: this.config.client,
        responseTimeMs: Date.now() - start,
      };
    } catch (err: any) {
      return {
        status: 'DISCONNECTED',
        host: this.config.baseUrl,
        destination: this.config.destinationName || 'S4H_ONPREM',
        client: this.config.client,
        responseTimeMs: Date.now() - start,
        error: err.message,
      };
    }
  }

  /**
   * Executes an authorized OData v2 request against SAP S/4HANA.
   */
  async get<T>(path: string, params: Record<string, string> = {}): Promise<T> {
    if (!this.isConfigured()) {
      throw new Error('SAP S/4HANA client is not configured with a valid host URL.');
    }

    const query = new URLSearchParams({
      'sap-client': this.config.client,
      '$format': 'json',
      ...params,
    }).toString();

    const normalizedBase = this.config.baseUrl.endsWith('/')
      ? this.config.baseUrl.slice(0, -1)
      : this.config.baseUrl;
    const normalizedPath = path.startsWith('/') ? path : `/${path}`;
    const url = `${normalizedBase}${normalizedPath}?${query}`;

    const headers: Record<string, string> = {
      'Accept': 'application/json',
      'Content-Type': 'application/json',
    };

    if (this.config.username && this.config.password) {
      const auth = Buffer.from(`${this.config.username}:${this.config.password}`).toString('base64');
      headers['Authorization'] = `Basic ${auth}`;
    }

    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 15000); // 15s timeout for SAP OData joins

    try {
      const res = await fetch(url, {
        method: 'GET',
        headers,
        signal: controller.signal,
      });

      if (!res.ok) {
        const errorText = await res.text();
        throw new Error(`SAP OData Error [HTTP ${res.status}]: ${errorText.slice(0, 300)}`);
      }

      const json = await res.json() as any;
      return (json?.d?.results ?? json?.d ?? json) as T;
    } catch (err: any) {
      if (err.name === 'AbortError') {
        throw new Error('SAP S/4HANA request timed out after 10 seconds.');
      }
      throw err;
    } finally {
      clearTimeout(timeout);
    }
  }
}
