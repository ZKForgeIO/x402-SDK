# ZKForge SDK

Official TypeScript SDK for integrating with ZKForge services.

## Features

- **x402 Payments**: Accept onchain payments for AI agents and APIs
- **Type-safe**: Full TypeScript support with detailed types
- **Simple API**: Easy-to-use methods for payment flows
- **Secure**: API key + secret authentication

## Installation

```bash
npm install @zkforge/sdk
```

Or use directly in your project:

```typescript
import { createX402Client } from './sdk';
```

## Quick Start

### Initialize Client

```typescript
import { createX402Client } from '@zkforge/sdk';

const client = createX402Client({
  apiKey: 'xk_c81449cbfc6c1dfde283eddc3988eea7',
  apiSecret: 'your_api_secret_here',
});
```

### Payment Flow

#### 1. Create Payment Challenge

```typescript
const challenge = await client.createPaymentChallenge({
  network: 'solana-mainnet',
  payTo: 'YOUR_WALLET_ADDRESS',
  amount: '0.1',
  currency: 'SOL',
  metadata: {
    orderId: '12345',
    description: 'AI API Access',
  },
});

console.log('Challenge ID:', challenge.challengeId);
console.log('Pay to:', challenge.payTo);
console.log('Amount:', challenge.amount);
```

#### 2. User Pays (Wallet/Client Side)

The user's wallet or client receives the challenge and produces an `x-payment` header:

```typescript
// This happens on the client/wallet side
const xPaymentHeader = wallet.generatePaymentHeader(challenge);
```

#### 3. Verify and Settle Payment

```typescript
const result = await client.verifyAndSettlePayment({
  xPaymentHeader: xPaymentHeader,
  challengeId: challenge.challengeId,
});

if (result.success) {
  console.log('Payment verified!');
  console.log('Transaction Hash:', result.transactionHash);
  console.log('Amount:', result.amount);

  // Unlock your resource/API here
  unlockResource();
} else {
  console.error('Payment failed:', result.message);
}
```

## API Reference

### `createX402Client(config)`

Creates a new x402 client instance.

**Parameters:**
- `config.apiKey` (string): Your x402 API key
- `config.apiSecret` (string): Your x402 API secret
- `config.baseUrl` (string, optional): Custom base URL (default: `https://api.zkforge.com`)

**Returns:** `X402Client`

### `client.createPaymentChallenge(challenge)`

Creates a payment challenge for a user to pay.

**Parameters:**
- `challenge.network` (string): Blockchain network (e.g., `solana-mainnet`, `ethereum-mainnet`)
- `challenge.payTo` (string): Your wallet address to receive payment
- `challenge.amount` (string): Payment amount
- `challenge.currency` (string, optional): Currency symbol (e.g., `SOL`, `ETH`)
- `challenge.metadata` (object, optional): Additional metadata

**Returns:** `Promise<ChallengeResponse>`

```typescript
interface ChallengeResponse {
  challengeId: string;
  network: string;
  payTo: string;
  amount: string;
  expiresAt: string;
  challenge: string;
}
```

### `client.verifyAndSettlePayment(verification)`

Verifies and settles a payment using the x-payment header from the wallet.

**Parameters:**
- `verification.xPaymentHeader` (string): The `x-payment` header from the wallet
- `verification.challengeId` (string): The challenge ID from `createPaymentChallenge`

**Returns:** `Promise<VerificationResponse>`

```typescript
interface VerificationResponse {
  success: boolean;
  transactionHash?: string;
  network?: string;
  amount?: string;
  paidAt?: string;
  message?: string;
}
```

### `client.getApiKey()`

Gets or automatically creates your API key.

**Returns:** `Promise<ApiKeyResponse>`

```typescript
interface ApiKeyResponse {
  apiKey: string;
  createdAt?: string;
  lastRotated?: string;
}
```

### `client.rotateApiKey()`

Rotates your API key + secret pair. **Warning:** This invalidates your old key.

**Returns:** `Promise<RotateKeyResponse>`

```typescript
interface RotateKeyResponse {
  apiKey: string;
  apiSecret: string;
  rotatedAt: string;
}
```

### `client.updateConfig(config)`

Updates client configuration dynamically.

**Parameters:**
- `config.apiKey` (string, optional): New API key
- `config.apiSecret` (string, optional): New API secret
- `config.baseUrl` (string, optional): New base URL

## Complete Example: AI API with Payment Gate

```typescript
import { createX402Client } from '@zkforge/sdk';
import express from 'express';

const app = express();
const x402 = createX402Client({
  apiKey: process.env.X402_API_KEY!,
  apiSecret: process.env.X402_API_SECRET!,
});

app.post('/api/ai/chat', async (req, res) => {
  try {
    const challenge = await x402.createPaymentChallenge({
      network: 'solana-mainnet',
      payTo: process.env.PAYMENT_WALLET!,
      amount: '0.01',
      currency: 'SOL',
      metadata: {
        service: 'ai-chat',
        model: 'gpt-4',
      },
    });

    res.json({
      message: 'Payment required',
      challenge,
    });
  } catch (error) {
    res.status(500).json({ error: 'Failed to create challenge' });
  }
});

app.post('/api/ai/chat/verify', async (req, res) => {
  try {
    const { xPaymentHeader, challengeId, prompt } = req.body;

    const result = await x402.verifyAndSettlePayment({
      xPaymentHeader,
      challengeId,
    });

    if (result.success) {
      const aiResponse = await generateAIResponse(prompt);

      res.json({
        success: true,
        response: aiResponse,
        transactionHash: result.transactionHash,
      });
    } else {
      res.status(402).json({
        success: false,
        message: 'Payment verification failed',
      });
    }
  } catch (error) {
    res.status(500).json({ error: 'Verification failed' });
  }
});

app.listen(3000, () => {
  console.log('AI API with x402 payments running on port 3000');
});
```

## Error Handling

```typescript
try {
  const challenge = await client.createPaymentChallenge({
    network: 'solana-mainnet',
    payTo: 'YOUR_WALLET',
    amount: '0.1',
  });
} catch (error) {
  if (error instanceof Error) {
    console.error('Payment challenge failed:', error.message);
  }
}
```

## Best Practices

1. **Store Secrets Securely**: Never commit API secrets to version control
2. **Use Environment Variables**: Store keys in `.env` files
3. **Validate Amounts**: Always validate payment amounts before settling
4. **Handle Expiration**: Challenges expire - handle expired challenges gracefully
5. **Log Transactions**: Keep audit logs of all payment verifications
6. **Rate Limiting**: Implement rate limiting to prevent abuse

## Environment Setup

Create a `.env` file:

```env
X402_API_KEY=xk_c81449cbfc6c1dfde283eddc3988eea7
X402_API_SECRET=your_secret_here
PAYMENT_WALLET=your_wallet_address
```

Load in your code:

```typescript
import 'dotenv/config';

const client = createX402Client({
  apiKey: process.env.X402_API_KEY!,
  apiSecret: process.env.X402_API_SECRET!,
});
```

## Support

- **Documentation**: [docs.zkforge.io](https://docs.zkforge.io)
- **GitHub**: [github.com/zkforge/sdk](https://github.com/zkforge/sdk)
- **Discord**: [discord.gg/zkforge](https://discord.gg/zkforge)
- **Email**: dev@zkforge.io

## License

MIT License - see LICENSE file for details

---

**Built with privacy at its core by the ZKForge team**
