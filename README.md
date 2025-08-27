# mcp-browser-client

Lightweight Model Context Protocol (MCP) client optimized for browser environments.

## Features

- 🌐 **Browser-native** - Built specifically for browser environments
- 🪶 **Lightweight** - < 30KB gzipped bundle size
- 🔌 **Multiple transports** - SSE, WebSocket, and HTTP streaming support
- 🔄 **Auto-reconnection** - Automatic reconnection with exponential backoff
- 📦 **Tree-shakeable** - Only bundle what you use
- 🔍 **TypeScript** - Full type safety and IntelliSense support
- ⚡ **Fast** - Optimized for performance
- 🎯 **Simple API** - Easy to use and understand

## Installation

```bash
npm install mcp-browser-client
```

Or using yarn:

```bash
yarn add mcp-browser-client
```

Or via CDN:

```html
<script src="https://unpkg.com/mcp-browser-client/dist/index.umd.js"></script>
```

## Quick Start

```typescript
import { SSETransport } from 'mcp-browser-client';

// Create SSE transport
const transport = new SSETransport('https://your-mcp-server.com/sse');

// Connect to the server
await transport.connect();

// Listen for messages
transport.addEventListener('message', (event) => {
  console.log('Received message:', event.detail);
});

// Send a message
const message = {
  jsonrpc: '2.0',
  id: '1',
  method: 'tools/list'
};

await transport.send(message);

// Clean up when done
transport.disconnect();
```

## Transports

### Server-Sent Events (SSE)
```typescript
import { SSETransport } from 'mcp-browser-client';

const transport = new SSETransport('https://example.com/sse', {
  retryAttempts: 3,
  retryDelay: 1000,
  headers: { 'Authorization': 'Bearer token' },
  timeout: 30000
});
```

### WebSocket
```typescript
import { WebSocketTransport } from 'mcp-browser-client';

const transport = new WebSocketTransport('wss://example.com/ws', {
  reconnectInterval: 5000,
  heartbeatInterval: 30000
});
```

### HTTP Streaming
```typescript
import { HTTPStreamTransport } from 'mcp-browser-client';

const transport = new HTTPStreamTransport('https://example.com/stream', {
  retryAttempts: 5,
  timeout: 30000
});
```

## API Reference

All transports extend the base `Transport` interface and support:

- `connect(): Promise<void>` - Connect to the server
- `disconnect(): void` - Disconnect from the server  
- `send(message: JsonRpcMessage): Promise<void>` - Send a JSON-RPC message
- `isConnected(): boolean` - Check connection status
- `addEventListener(type, listener)` - Listen for events (message, error, connect, disconnect)

## Browser Support

- Chrome 60+
- Firefox 60+
- Safari 12+
- Edge 79+

## License

MIT © MCP Browser Client

## Acknowledgments

Built for the Model Context Protocol ecosystem. Learn more at [modelcontextprotocol.io](https://modelcontextprotocol.io).