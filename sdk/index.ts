/**
 * ZKForge SDK
 *
 * Official SDK for integrating with ZKForge services including x402 payments.
 */

export {
  X402Client,
  createX402Client,
  type X402Config,
  type PaymentChallenge,
  type ChallengeResponse,
  type PaymentVerification,
  type VerificationResponse,
  type ApiKeyResponse,
  type RotateKeyResponse,
} from './x402-client';

export const SDK_VERSION = '1.0.0';
