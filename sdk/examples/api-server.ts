/**
 * API Server with x402 Payment Gate Example
 *
 * Demonstrates how to build an AI API that requires payment per request.
 */

import { createX402Client } from '../x402-client';

const client = createX402Client({
  apiKey: process.env.X402_API_KEY || 'xk_c81449cbfc6c1dfde283eddc3988eea7',
  apiSecret: process.env.X402_API_SECRET || 'your_api_secret_here',
});

interface RequestPaymentBody {
  service: string;
  model?: string;
}

interface VerifyPaymentBody {
  xPaymentHeader: string;
  challengeId: string;
  prompt: string;
}

async function handleRequestPayment(body: RequestPaymentBody) {
  const { service, model = 'gpt-4' } = body;

  const priceMap: Record<string, string> = {
    'ai-chat': '0.01',
    'image-gen': '0.05',
    'code-gen': '0.02',
  };

  const amount = priceMap[service] || '0.01';

  const challenge = await client.createPaymentChallenge({
    network: 'solana-mainnet',
    payTo: process.env.PAYMENT_WALLET || 'YOUR_WALLET_ADDRESS',
    amount,
    currency: 'SOL',
    metadata: {
      service,
      model,
      timestamp: new Date().toISOString(),
    },
  });

  return {
    status: 402,
    body: {
      message: 'Payment required',
      challenge,
      amount: `${amount} SOL`,
    },
  };
}

async function handleVerifyPayment(body: VerifyPaymentBody) {
  const { xPaymentHeader, challengeId, prompt } = body;

  const result = await client.verifyAndSettlePayment({
    xPaymentHeader,
    challengeId,
  });

  if (result.success) {
    const aiResponse = await generateAIResponse(prompt);

    return {
      status: 200,
      body: {
        success: true,
        response: aiResponse,
        transactionHash: result.transactionHash,
        network: result.network,
        paidAt: result.paidAt,
      },
    };
  } else {
    return {
      status: 402,
      body: {
        success: false,
        message: 'Payment verification failed',
        details: result.message,
      },
    };
  }
}

async function generateAIResponse(prompt: string): Promise<string> {
  console.log(`Generating AI response for: "${prompt}"`);

  return `This is a simulated AI response to: "${prompt}". In production, this would call your actual AI model.`;
}

async function simulateAPIServer() {
  console.log('=== x402 API Server Simulation ===\n');

  console.log('1. Client requests AI service...');
  const paymentResponse = await handleRequestPayment({
    service: 'ai-chat',
    model: 'gpt-4',
  });

  console.log(`Status: ${paymentResponse.status}`);
  console.log('Response:', JSON.stringify(paymentResponse.body, null, 2));
  console.log();

  console.log('2. Client pays and submits verification...');
  const verifyResponse = await handleVerifyPayment({
    xPaymentHeader: 'simulated_x_payment_header',
    challengeId: paymentResponse.body.challenge.challengeId,
    prompt: 'What is zkSTARK?',
  });

  console.log(`Status: ${verifyResponse.status}`);
  console.log('Response:', JSON.stringify(verifyResponse.body, null, 2));
}

if (require.main === module) {
  simulateAPIServer().catch(console.error);
}

export { handleRequestPayment, handleVerifyPayment, generateAIResponse };
