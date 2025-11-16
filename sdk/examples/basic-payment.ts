/**
 * Basic Payment Flow Example
 *
 * Demonstrates how to create a payment challenge and verify payment.
 */

import { createX402Client } from '../x402-client';

async function basicPaymentFlow() {
  const client = createX402Client({
    apiKey: 'xk_c81449cbfc6c1dfde283eddc3988eea7',
    apiSecret: 'your_api_secret_here',
  });

  console.log('=== x402 Basic Payment Flow ===\n');

  try {
    console.log('Step 1: Creating payment challenge...');
    const challenge = await client.createPaymentChallenge({
      network: 'solana-mainnet',
      payTo: 'YOUR_WALLET_ADDRESS',
      amount: '0.1',
      currency: 'SOL',
      metadata: {
        orderId: 'order_12345',
        description: 'AI Chat Access',
      },
    });

    console.log('✓ Challenge created successfully!');
    console.log(`  Challenge ID: ${challenge.challengeId}`);
    console.log(`  Pay to: ${challenge.payTo}`);
    console.log(`  Amount: ${challenge.amount} SOL`);
    console.log(`  Expires at: ${challenge.expiresAt}\n`);

    console.log('Step 2: User pays with wallet (simulated)...');
    console.log('  Waiting for x-payment header from wallet...\n');

    const xPaymentHeader = 'simulated_payment_header_from_wallet';

    console.log('Step 3: Verifying and settling payment...');
    const result = await client.verifyAndSettlePayment({
      xPaymentHeader,
      challengeId: challenge.challengeId,
    });

    if (result.success) {
      console.log('✓ Payment verified successfully!');
      console.log(`  Transaction Hash: ${result.transactionHash}`);
      console.log(`  Network: ${result.network}`);
      console.log(`  Amount: ${result.amount}`);
      console.log(`  Paid at: ${result.paidAt}\n`);
      console.log('🎉 Resource unlocked! User can now access the AI service.');
    } else {
      console.log('✗ Payment verification failed');
      console.log(`  Reason: ${result.message}`);
    }
  } catch (error) {
    console.error('Error:', error instanceof Error ? error.message : error);
  }
}

if (require.main === module) {
  basicPaymentFlow();
}

export { basicPaymentFlow };
