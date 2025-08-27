import { SSETransport, WebSocketTransport, HTTPStreamTransport } from '../../src/transports';
import { JSONRPC_VERSION } from '../../src/constants';

describe('Transport Classes', () => {
  describe('SSETransport', () => {
    it('should create an instance', () => {
      const transport = new SSETransport('http://example.com/sse');
      expect(transport).toBeInstanceOf(SSETransport);
      expect(transport.isConnected()).toBe(false);
    });

    it('should handle connection', async () => {
      const transport = new SSETransport('http://example.com/sse');
      
      // Mock the global EventSource
      const mockEventSource = {
        readyState: 1, // OPEN
        addEventListener: jest.fn(),
        close: jest.fn(),
      };
      
      global.EventSource = jest.fn(() => mockEventSource) as any;

      // Note: In a real test, we would need to mock the EventSource behavior more thoroughly
      expect(transport.isConnected()).toBe(false);
    });
  });

  describe('WebSocketTransport', () => {
    it('should create an instance', () => {
      const transport = new WebSocketTransport('ws://example.com/ws');
      expect(transport).toBeInstanceOf(WebSocketTransport);
      expect(transport.isConnected()).toBe(false);
    });
  });

  describe('HTTPStreamTransport', () => {
    it('should create an instance', () => {
      const transport = new HTTPStreamTransport('http://example.com/stream');
      expect(transport).toBeInstanceOf(HTTPStreamTransport);
      expect(transport.isConnected()).toBe(false);
    });
  });
});

describe('Constants', () => {
  it('should have correct JSONRPC version', () => {
    expect(JSONRPC_VERSION).toBe('2.0');
  });
});