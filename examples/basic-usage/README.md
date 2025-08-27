# Basic Usage Examples

This directory contains two HTML examples demonstrating how to use the mcp-browser-client package:

## Files

- **`index.html`** - Uses UMD build, works when opened directly from file system
- **`index-esm.html`** - Uses ES modules, requires HTTP server
- **`README.md`** - This file

## CORS and File System Issues

When opening HTML files directly from the file system (`file://` URLs), browsers impose CORS restrictions that prevent loading ES modules. This is why you see the error:

```
Cross-Origin Request Blocked: The Same Origin Policy disallows reading the remote resource at file:///...
```

## Solutions

### Option 1: Use UMD Build (Recommended for quick testing)
Open `index.html` directly in your browser. This version uses the UMD build which works with `file://` URLs.

### Option 2: Serve with HTTP Server (Recommended for development)
Run a local HTTP server to serve the files:

```bash
# From the project root directory (mcp-browser-client/)

# Option 1: Using Python
python -m http.server 8000

# Option 2: Using Node.js
npx serve . -p 8000

# Option 3: Using PHP  
php -S localhost:8000
```

Then visit:
- http://localhost:8000/examples/basic-usage/index.html (UMD version)
- http://localhost:8000/examples/basic-usage/index-esm.html (ES modules version)

### Option 3: Use npm serve script (if available)
```bash
npm run serve  # if you add this script to package.json
```

## Usage

1. Open the HTML file in your browser
2. Modify the "Server Endpoint" field to point to your MCP server
3. Select the transport type (SSE, WebSocket, or HTTP Streaming)
4. Click "Connect" to establish connection
5. Click "Send Test Message" to send a `tools/list` request
6. Check the output area for messages and responses

## Notes

- The examples use mock endpoints by default
- Replace `https://mcp.example.com/sse` with your actual MCP server URL
- All transport types are demonstrated but will fail without a real server
- Check browser console for additional debugging information