// Jest test setup
import 'jest-environment-jsdom';

// Mock TextDecoder and TextEncoder for Node.js environment
if (typeof global.TextDecoder === 'undefined') {
  global.TextDecoder = require('util').TextDecoder;
}

if (typeof global.TextEncoder === 'undefined') {
  global.TextEncoder = require('util').TextEncoder;
}

// Mock EventSource globally
global.EventSource = class MockEventSource extends EventTarget {
  public readyState: number = 0;
  public url: string;
  public withCredentials: boolean = false;

  static readonly CONNECTING = 0;
  static readonly OPEN = 1;
  static readonly CLOSED = 2;

  constructor(url: string, eventSourceInitDict?: EventSourceInit) {
    super();
    this.url = url;
    this.withCredentials = eventSourceInitDict?.withCredentials || false;
    
    // Simulate async connection
    setTimeout(() => {
      this.readyState = 1; // OPEN
      this.dispatchEvent(new Event('open'));
    }, 0);
  }

  close(): void {
    this.readyState = 2; // CLOSED
    this.dispatchEvent(new Event('close'));
  }

  addEventListener(type: string, listener: EventListener): void {
    super.addEventListener(type, listener);
  }

  removeEventListener(type: string, listener: EventListener): void {
    super.removeEventListener(type, listener);
  }
} as any;

// Mock WebSocket globally
global.WebSocket = class MockWebSocket extends EventTarget {
  public readyState: number = 0;
  public url: string;
  public protocol: string = '';
  public bufferedAmount: number = 0;
  public extensions: string = '';

  static readonly CONNECTING = 0;
  static readonly OPEN = 1;
  static readonly CLOSING = 2;
  static readonly CLOSED = 3;

  public onopen: ((event: Event) => void) | null = null;
  public onmessage: ((event: MessageEvent) => void) | null = null;
  public onclose: ((event: CloseEvent) => void) | null = null;
  public onerror: ((event: Event) => void) | null = null;

  constructor(url: string, protocols?: string | string[]) {
    super();
    this.url = url;
    if (typeof protocols === 'string') {
      this.protocol = protocols;
    } else if (Array.isArray(protocols) && protocols.length > 0) {
      this.protocol = protocols[0];
    }
    
    // Simulate async connection
    setTimeout(() => {
      this.readyState = 1; // OPEN
      const event = new Event('open');
      if (this.onopen) this.onopen(event);
      this.dispatchEvent(event);
    }, 0);
  }

  send(data: string | ArrayBuffer | Blob | ArrayBufferView): void {
    if (this.readyState !== 1) {
      throw new Error('WebSocket is not open');
    }
    // Mock sending data - data parameter is used for type checking
    void data;
  }

  close(code?: number, reason?: string): void {
    this.readyState = 3; // CLOSED
    const event = new CloseEvent('close', { code: code || 1000, reason: reason || '' });
    if (this.onclose) this.onclose(event);
    this.dispatchEvent(event);
  }
} as any;