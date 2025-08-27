export const MCP_PROTOCOL_VERSION = '2024-11-05';

export const MCP_METHODS = {
  INITIALIZE: 'initialize',
  INITIALIZED: 'initialized',
  TOOLS_LIST: 'tools/list',
  TOOLS_CALL: 'tools/call',
  RESOURCES_LIST: 'resources/list',
  RESOURCES_READ: 'resources/read',
  PROMPTS_LIST: 'prompts/list',
  PROMPTS_GET: 'prompts/get',
} as const;

export const JSONRPC_VERSION = '2.0';

export const DEFAULT_TIMEOUT = 30000;
export const DEFAULT_RETRY_ATTEMPTS = 3;
export const DEFAULT_RETRY_DELAY = 1000;