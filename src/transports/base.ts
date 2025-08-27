import { JsonRpcMessage } from '../protocol/jsonrpc';

export interface Transport extends EventTarget {
  connect(): Promise<void>;
  disconnect(): void;
  send(message: JsonRpcMessage): Promise<void>;
  isConnected(): boolean;
}

export interface BaseTransportOptions {
  retryAttempts?: number;
  retryDelay?: number;
  headers?: Record<string, string>;
  timeout?: number;
}

export abstract class BaseTransport extends EventTarget implements Transport {
  protected options: Required<BaseTransportOptions>;

  constructor(options: BaseTransportOptions = {}) {
    super();
    this.options = {
      retryAttempts: 3,
      retryDelay: 1000,
      timeout: 30000,
      headers: {},
      ...options,
    };
  }

  abstract connect(): Promise<void>;
  abstract disconnect(): void;
  abstract send(message: JsonRpcMessage): Promise<void>;
  abstract isConnected(): boolean;

  protected emitMessage(message: JsonRpcMessage): void {
    this.dispatchEvent(new CustomEvent('message', { detail: message }));
  }

  protected emitError(error: Error): void {
    this.dispatchEvent(new CustomEvent('error', { detail: error }));
  }

  protected emitConnect(): void {
    this.dispatchEvent(new CustomEvent('connect'));
  }

  protected emitDisconnect(): void {
    this.dispatchEvent(new CustomEvent('disconnect'));
  }
}