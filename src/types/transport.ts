import { JsonRpcMessage } from '../protocol/jsonrpc';

export interface Transport extends EventTarget {
  connect(): Promise<void>;
  disconnect(): void;
  send(message: JsonRpcMessage): Promise<void>;
  isConnected(): boolean;
}

export interface TransportOptions {
  retryAttempts?: number;
  retryDelay?: number;
  headers?: Record<string, string>;
  timeout?: number;
}