// Main exports for the mcp-browser-client package
// Export transport implementations (avoiding name conflicts)
export { 
  BaseTransport, 
  SSETransport, 
  HTTPStreamTransport, 
  WebSocketTransport,
  type BaseTransportOptions,
  type SSETransportOptions,
  type HTTPStreamTransportOptions,
  type WebSocketTransportOptions
} from './transports';

// Export protocol types and utilities
export * from './protocol';

// Export type definitions (excluding Transport interface to avoid conflicts)
export type { 
  Implementation,
  ClientCapabilities,
  ServerCapabilities,
  Tool,
  ToolResult,
  ContentPart,
  Resource,
  ResourceContent,
  Prompt,
  PromptArgument,
  PromptResult,
  PromptMessage,
  InitializeRequest,
  ToolCallRequest,
  ListToolsRequest,
  ListResourcesRequest,
  ReadResourceRequest,
  ListPromptsRequest,
  GetPromptRequest,
  MCPClientOptions,
  PendingRequest
} from './types';

// Export constants
export * from './constants';

// Export utilities
export * from './utils';