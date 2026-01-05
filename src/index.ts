/**
 * @perkos/util-x402-headers
 *
 * x402 V2 HTTP Headers Utility
 * Provides standardized response headers for x402 V2 protocol compliance.
 * Enables agent discovery, request tracing, and protocol versioning.
 */

import { CHAIN_IDS, type SupportedNetwork } from "@perkos/util-chains";

// ============ Request ID Generation ============

/**
 * Generate a unique request ID for tracing x402 requests
 */
export function generateRequestId(): string {
  const timestamp = Date.now().toString(36);
  const random = Math.random().toString(36).substring(2, 8);
  return `x402-${timestamp}-${random}`;
}

// ============ Chain/Network Utilities ============

/**
 * Get chain ID from network name
 */
export function getChainId(network: string): number | null {
  const chainIdMap: Record<string, number> = {
    avalanche: CHAIN_IDS.AVALANCHE,
    "avalanche-fuji": CHAIN_IDS.AVALANCHE_FUJI,
    celo: CHAIN_IDS.CELO,
    "celo-sepolia": CHAIN_IDS.CELO_SEPOLIA,
    base: CHAIN_IDS.BASE,
    "base-sepolia": CHAIN_IDS.BASE_SEPOLIA,
    ethereum: CHAIN_IDS.ETHEREUM,
    sepolia: CHAIN_IDS.SEPOLIA,
    polygon: CHAIN_IDS.POLYGON,
    "polygon-amoy": CHAIN_IDS.POLYGON_AMOY,
    monad: CHAIN_IDS.MONAD,
    "monad-testnet": CHAIN_IDS.MONAD_TESTNET,
    arbitrum: CHAIN_IDS.ARBITRUM,
    "arbitrum-sepolia": CHAIN_IDS.ARBITRUM_SEPOLIA,
    optimism: CHAIN_IDS.OPTIMISM,
    "optimism-sepolia": CHAIN_IDS.OPTIMISM_SEPOLIA,
  };
  return chainIdMap[network] || null;
}

/**
 * Convert network name to CAIP-2 format
 */
export function networkToCAIP2(network: string): string | null {
  const chainId = getChainId(network);
  return chainId ? `eip155:${chainId}` : null;
}

/**
 * Convert CAIP-2 format to network name
 */
export function caip2ToNetwork(caip2: string): SupportedNetwork | null {
  const caip2Map: Record<string, SupportedNetwork> = {
    "eip155:43114": "avalanche",
    "eip155:43113": "avalanche-fuji",
    "eip155:42220": "celo",
    "eip155:11142220": "celo-sepolia",
    "eip155:8453": "base",
    "eip155:84532": "base-sepolia",
    "eip155:1": "ethereum",
    "eip155:11155111": "sepolia",
    "eip155:137": "polygon",
    "eip155:80002": "polygon-amoy",
    "eip155:10142": "monad",
    "eip155:10143": "monad-testnet",
    "eip155:42161": "arbitrum",
    "eip155:421614": "arbitrum-sepolia",
    "eip155:10": "optimism",
    "eip155:11155420": "optimism-sepolia",
  };
  return caip2Map[caip2] || null;
}

// ============ Block Explorer URLs ============

const BLOCK_EXPLORER_URLS: Record<string, string> = {
  avalanche: "https://snowtrace.io/tx/",
  "avalanche-fuji": "https://testnet.snowtrace.io/tx/",
  base: "https://basescan.org/tx/",
  "base-sepolia": "https://sepolia.basescan.org/tx/",
  celo: "https://explorer.celo.org/mainnet/tx/",
  "celo-sepolia": "https://celo-sepolia.blockscout.com/tx/",
  ethereum: "https://etherscan.io/tx/",
  sepolia: "https://sepolia.etherscan.io/tx/",
  polygon: "https://polygonscan.com/tx/",
  "polygon-amoy": "https://amoy.polygonscan.com/tx/",
  arbitrum: "https://arbiscan.io/tx/",
  "arbitrum-sepolia": "https://sepolia.arbiscan.io/tx/",
  optimism: "https://optimistic.etherscan.io/tx/",
  "optimism-sepolia": "https://sepolia-optimism.etherscan.io/tx/",
  monad: "https://monadexplorer.com/tx/",
  "monad-testnet": "https://testnet.monadexplorer.com/tx/",
};

/**
 * Get block explorer transaction URL
 */
export function getBlockExplorerTxUrl(network: string, txHash: string): string | null {
  const baseUrl = BLOCK_EXPLORER_URLS[network];
  return baseUrl ? `${baseUrl}${txHash}` : null;
}

// ============ HTTP Headers ============

/**
 * Base V2 headers for all x402 responses
 */
export function getBaseHeaders(): Record<string, string> {
  return {
    "Content-Type": "application/json",
    "X-x402-Version": "2.0.0",
    "X-x402-Protocol": "1",
  };
}

export interface VerifyHeadersParams {
  requestId: string;
  network: string;
  scheme: "exact" | "deferred";
  isValid: boolean;
  payer?: string | null;
}

/**
 * Headers for verify responses
 */
export function getVerifyHeaders(params: VerifyHeadersParams): Record<string, string> {
  const chainId = getChainId(params.network);
  const headers: Record<string, string> = {
    ...getBaseHeaders(),
    "X-x402-Request-Id": params.requestId,
    "X-x402-Network": params.network,
    "X-x402-Scheme": params.scheme,
    "X-x402-Valid": params.isValid.toString(),
  };

  if (chainId) {
    headers["X-x402-Chain-Id"] = chainId.toString();
    headers["X-x402-CAIP2"] = `eip155:${chainId}`;
  }

  if (params.payer) {
    headers["X-x402-Payer"] = params.payer;
  }

  return headers;
}

export interface SettleHeadersParams {
  requestId: string;
  network: string;
  scheme: "exact" | "deferred";
  success: boolean;
  payer?: string | null;
  transaction?: string | null;
}

/**
 * Headers for settle responses
 */
export function getSettleHeaders(params: SettleHeadersParams): Record<string, string> {
  const chainId = getChainId(params.network);
  const headers: Record<string, string> = {
    ...getBaseHeaders(),
    "X-x402-Request-Id": params.requestId,
    "X-x402-Network": params.network,
    "X-x402-Scheme": params.scheme,
    "X-x402-Success": params.success.toString(),
  };

  if (chainId) {
    headers["X-x402-Chain-Id"] = chainId.toString();
    headers["X-x402-CAIP2"] = `eip155:${chainId}`;
  }

  if (params.payer) {
    headers["X-x402-Payer"] = params.payer;
  }

  if (params.transaction) {
    headers["X-x402-Transaction"] = params.transaction;
  }

  return headers;
}

// ============ V2 Receipt ============

export interface V2Receipt {
  version: "2.0.0";
  requestId: string;
  timestamp: string;
  network: {
    name: string;
    chainId: number | null;
    caip2: string | null;
  };
  payment: {
    scheme: "exact" | "deferred";
    payer: string | null;
    amount?: string;
    asset?: string;
  };
  settlement: {
    success: boolean;
    transaction: string | null;
    blockExplorer?: string | null;
  };
}

export interface CreateReceiptParams {
  requestId: string;
  network: string;
  scheme: "exact" | "deferred";
  success: boolean;
  payer: string | null;
  transaction: string | null;
  amount?: string;
  asset?: string;
}

/**
 * Create a V2 receipt for settle responses
 */
export function createV2Receipt(params: CreateReceiptParams): V2Receipt {
  const chainId = getChainId(params.network);

  return {
    version: "2.0.0",
    requestId: params.requestId,
    timestamp: new Date().toISOString(),
    network: {
      name: params.network,
      chainId,
      caip2: chainId ? `eip155:${chainId}` : null,
    },
    payment: {
      scheme: params.scheme,
      payer: params.payer,
      ...(params.amount && { amount: params.amount }),
      ...(params.asset && { asset: params.asset }),
    },
    settlement: {
      success: params.success,
      transaction: params.transaction,
      blockExplorer: params.transaction
        ? getBlockExplorerTxUrl(params.network, params.transaction)
        : null,
    },
  };
}

// ============ Payment Requirements Header ============

export interface PaymentRequirementsHeader {
  scheme: "exact" | "deferred";
  network: string;
  maxAmountRequired: string;
  resource: string;
  description?: string;
  mimeType?: string;
  payTo: string;
  asset: string;
  outputSchema?: string;
  extra?: Record<string, unknown>;
}

/**
 * Build WWW-Authenticate header value for 402 responses
 */
export function buildWWWAuthenticateHeader(requirements: PaymentRequirementsHeader): string {
  const chainId = getChainId(requirements.network);
  const caip2 = chainId ? `eip155:${chainId}` : requirements.network;

  const parts = [
    `x402 scheme="${requirements.scheme}"`,
    `network="${caip2}"`,
    `maxAmountRequired="${requirements.maxAmountRequired}"`,
    `resource="${requirements.resource}"`,
    `payTo="${requirements.payTo}"`,
    `asset="${requirements.asset}"`,
  ];

  if (requirements.description) {
    parts.push(`description="${requirements.description}"`);
  }

  if (requirements.mimeType) {
    parts.push(`mimeType="${requirements.mimeType}"`);
  }

  if (requirements.outputSchema) {
    parts.push(`outputSchema="${requirements.outputSchema}"`);
  }

  return parts.join(", ");
}

/**
 * Parse WWW-Authenticate header value
 */
export function parseWWWAuthenticateHeader(header: string): PaymentRequirementsHeader | null {
  if (!header.startsWith("x402 ")) {
    return null;
  }

  const result: Partial<PaymentRequirementsHeader> = {};
  const paramRegex = /(\w+)="([^"]+)"/g;
  let match;

  while ((match = paramRegex.exec(header)) !== null) {
    const [, key, value] = match;
    switch (key) {
      case "scheme":
        result.scheme = value as "exact" | "deferred";
        break;
      case "network":
        // Handle both CAIP-2 and legacy network names
        result.network = caip2ToNetwork(value) || value;
        break;
      case "maxAmountRequired":
        result.maxAmountRequired = value;
        break;
      case "resource":
        result.resource = value;
        break;
      case "description":
        result.description = value;
        break;
      case "mimeType":
        result.mimeType = value;
        break;
      case "payTo":
        result.payTo = value;
        break;
      case "asset":
        result.asset = value;
        break;
      case "outputSchema":
        result.outputSchema = value;
        break;
    }
  }

  // Validate required fields
  if (
    !result.scheme ||
    !result.network ||
    !result.maxAmountRequired ||
    !result.resource ||
    !result.payTo ||
    !result.asset
  ) {
    return null;
  }

  return result as PaymentRequirementsHeader;
}
