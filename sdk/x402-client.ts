/**
 * x402 Payment SDK
 *
 * A TypeScript SDK for interacting with the 404 Payments API powered by x402 protocol.
 * Enables onchain payments for AI agents and APIs.
 */

const BASE_URL = 'https://api.zkforge.com';

export interface X402Config {
  apiKey: string;
  apiSecret: string;
  baseUrl?: string;
}

export interface PaymentChallenge {
  network: string;
  payTo: string;
  amount: string;
  currency?: string;
  metadata?: Record<string, any>;
}

export interface ChallengeResponse {
  challengeId: string;
  network: string;
  payTo: string;
  amount: string;
  expiresAt: string;
  challenge: string;
}

export interface PaymentVerification {
  xPaymentHeader: string;
  challengeId: string;
}

export interface VerificationResponse {
  success: boolean;
  transactionHash?: string;
  network?: string;
  amount?: string;
  paidAt?: string;
  message?: string;
}

export interface ApiKeyResponse {
  apiKey: string;
  createdAt?: string;
  lastRotated?: string;
}

export interface RotateKeyResponse {
  apiKey: string;
  apiSecret: string;
  rotatedAt: string;
}

export class X402Client {
  private config: Required<X402Config>;

  constructor(config: X402Config) {
    this.config = {
      apiKey: config.apiKey,
      apiSecret: config.apiSecret,
      baseUrl: config.baseUrl || BASE_URL,
    };
  }

  private async makeRequest<T>(
    endpoint: string,
    options: RequestInit = {}
  ): Promise<T> {
    const url = `${this.config.baseUrl}${endpoint}`;

    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
      'x-api-key': this.config.apiKey,
      'x-api-secret': this.config.apiSecret,
      ...((options.headers as Record<string, string>) || {}),
    };

    const response = await fetch(url, {
      ...options,
      headers,
    });

    if (!response.ok) {
      const errorText = await response.text();
      throw new Error(
        `x402 API Error: ${response.status} ${response.statusText} - ${errorText}`
      );
    }

    return response.json();
  }

  async getApiKey(): Promise<ApiKeyResponse> {
    return this.makeRequest<ApiKeyResponse>('/404/keys', {
      method: 'GET',
    });
  }

  async rotateApiKey(): Promise<RotateKeyResponse> {
    return this.makeRequest<RotateKeyResponse>('/404/keys/rotate', {
      method: 'POST',
    });
  }

  async createPaymentChallenge(
    challenge: PaymentChallenge
  ): Promise<ChallengeResponse> {
    return this.makeRequest<ChallengeResponse>('/404/payments/challenge', {
      method: 'POST',
      body: JSON.stringify(challenge),
    });
  }

  async verifyAndSettlePayment(
    verification: PaymentVerification
  ): Promise<VerificationResponse> {
    return this.makeRequest<VerificationResponse>(
      '/404/payments/verify-and-settle',
      {
        method: 'POST',
        body: JSON.stringify(verification),
      }
    );
  }

  updateConfig(config: Partial<X402Config>): void {
    if (config.apiKey) this.config.apiKey = config.apiKey;
    if (config.apiSecret) this.config.apiSecret = config.apiSecret;
    if (config.baseUrl) this.config.baseUrl = config.baseUrl;
  }
}

export function createX402Client(config: X402Config): X402Client {
  return new X402Client(config);
}
