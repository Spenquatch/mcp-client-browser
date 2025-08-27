import { JsonRpcMessage } from '../protocol/jsonrpc';
import { BaseTransport, BaseTransportOptions } from './base';

export interface HTTPStreamTransportOptions extends BaseTransportOptions {
  // HTTP-specific options can be added here
}

export class HTTPStreamTransport extends BaseTransport {
  private reader: ReadableStreamDefaultReader<Uint8Array> | null = null;
  private decoder = new TextDecoder();
  private buffer = '';
  private connected = false;
  private abortController: AbortController | null = null;

  constructor(
    private endpoint: string,
    options: HTTPStreamTransportOptions = {}
  ) {
    super(options);
  }

  async connect(): Promise<void> {
    if (this.isConnected()) {
      return;
    }

    this.abortController = new AbortController();

    try {
      const response = await fetch(this.endpoint, {
        headers: {
          'Accept': 'text/event-stream',
          ...this.options.headers,
        },
        signal: this.abortController.signal,
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      if (!response.body) {
        throw new Error('Response body is null');
      }

      this.reader = response.body.getReader();
      this.connected = true;
      this.emitConnect();
      
      // Start reading the stream
      this.readStream();
    } catch (error) {
      this.connected = false;
      this.emitError(error as Error);
      throw error;
    }
  }

  private async readStream(): Promise<void> {
    if (!this.reader) return;

    try {
      while (this.connected) {
        const { done, value } = await this.reader.read();
        
        if (done) {
          break;
        }

        this.buffer += this.decoder.decode(value, { stream: true });
        const lines = this.buffer.split('\n');
        
        // Keep the last incomplete line in buffer
        this.buffer = lines.pop() || '';

        for (const line of lines) {
          const trimmedLine = line.trim();
          if (trimmedLine) {
            try {
              const message = JSON.parse(trimmedLine) as JsonRpcMessage;
              this.emitMessage(message);
            } catch (error) {
              // Skip invalid JSON lines - they might be SSE comments or other data
              console.warn('Failed to parse HTTP stream message:', trimmedLine);
            }
          }
        }
      }
    } catch (error) {
      if (!this.abortController?.signal.aborted) {
        this.emitError(error as Error);
      }
    } finally {
      this.connected = false;
      this.emitDisconnect();
    }
  }

  async send(message: JsonRpcMessage): Promise<void> {
    if (!this.connected) {
      throw new Error('HTTP transport not connected');
    }

    const response = await fetch(this.endpoint, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...this.options.headers,
      },
      body: JSON.stringify(message),
    });

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }
  }

  disconnect(): void {
    this.connected = false;
    
    if (this.abortController) {
      this.abortController.abort();
      this.abortController = null;
    }
    
    if (this.reader) {
      this.reader.cancel();
      this.reader = null;
    }
    
    this.buffer = '';
    this.emitDisconnect();
  }

  isConnected(): boolean {
    return this.connected;
  }
}