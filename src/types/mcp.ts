import { JsonRpcRequest } from '../protocol/jsonrpc';

export interface Implementation {
  name: string;
  version: string;
}

export interface ClientCapabilities {
  experimental?: Record<string, any>;
  sampling?: object;
}

export interface ServerCapabilities {
  experimental?: Record<string, any>;
  logging?: object;
  prompts?: {
    listChanged?: boolean;
  };
  resources?: {
    subscribe?: boolean;
    listChanged?: boolean;
  };
  tools?: {
    listChanged?: boolean;
  };
}

export interface Tool {
  name: string;
  description?: string;
  inputSchema: {
    type: 'object';
    properties?: Record<string, any>;
    required?: string[];
  };
}

export interface ToolResult {
  content: ContentPart[];
  isError?: boolean;
}

export interface ContentPart {
  type: 'text' | 'image' | 'resource';
  text?: string;
  data?: string;
  mimeType?: string;
  uri?: string;
}

export interface Resource {
  uri: string;
  name: string;
  description?: string;
  mimeType?: string;
}

export interface ResourceContent {
  uri: string;
  mimeType?: string;
  content: ContentPart[];
}

export interface Prompt {
  name: string;
  description?: string;
  arguments?: PromptArgument[];
}

export interface PromptArgument {
  name: string;
  description?: string;
  required?: boolean;
}

export interface PromptResult {
  description?: string;
  messages: PromptMessage[];
}

export interface PromptMessage {
  role: 'user' | 'assistant';
  content: ContentPart;
}

// MCP Request Types
export interface InitializeRequest extends JsonRpcRequest {
  method: 'initialize';
  params: {
    protocolVersion: string;
    capabilities: ClientCapabilities;
    clientInfo: Implementation;
  };
}

export interface ToolCallRequest extends JsonRpcRequest {
  method: 'tools/call';
  params: {
    name: string;
    arguments: Record<string, any>;
  };
}

export interface ListToolsRequest extends JsonRpcRequest {
  method: 'tools/list';
}

export interface ListResourcesRequest extends JsonRpcRequest {
  method: 'resources/list';
}

export interface ReadResourceRequest extends JsonRpcRequest {
  method: 'resources/read';
  params: {
    uri: string;
  };
}

export interface ListPromptsRequest extends JsonRpcRequest {
  method: 'prompts/list';
}

export interface GetPromptRequest extends JsonRpcRequest {
  method: 'prompts/get';
  params: {
    name: string;
    arguments?: Record<string, any>;
  };
}