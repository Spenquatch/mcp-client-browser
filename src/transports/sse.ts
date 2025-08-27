import { JsonRpcMessage } from '../protocol/jsonrpc';
import { BaseTransport, BaseTransportOptions } from './base';

export interface SSETransportOptions extends BaseTransportOptions {
  // SSE-specific options can be added here
}

export class SSETransport extends BaseTransport {
  private eventSource: EventSource | null = null;
  private messageUrl: string | null = null;

  // Expose eventSource for debugging purposes
  get debugEventSource(): EventSource | null {
    return this.eventSource;
  }

  constructor(
    private endpoint: string,
    options: SSETransportOptions = {}
  ) {
    super(options);
  }

  async connect(): Promise<void> {
    if (this.isConnected()) {
      return;
    }

    return new Promise((resolve, reject) => {
      try {
        this.eventSource = new EventSource(this.endpoint);
        
        const handleOpen = (): void => {
          this.emitConnect();
          resolve();
        };

        const handleError = (): void => {
          const error = new Error('SSE connection failed');
          this.emitError(error);
          if (this.eventSource?.readyState === EventSource.CLOSED) {
            reject(error);
          }
        };

        const handleEndpoint = (event: MessageEvent): void => {
          // Handle both absolute and relative URLs
          try {
            this.messageUrl = new URL(event.data, this.endpoint).toString();
          } catch (error) {
            // Fallback to treating as absolute URL
            this.messageUrl = event.data;
          }
        };

        const handleMessage = (event: MessageEvent): void => {
          try {
            const message = JSON.parse(event.data) as JsonRpcMessage;
            this.emitMessage(message);
          } catch (error) {
            this.emitError(new Error(`Failed to parse SSE message: ${error}`));
          }
        };

        this.eventSource.addEventListener('open', handleOpen);
        this.eventSource.addEventListener('error', handleError);
        this.eventSource.addEventListener('endpoint', handleEndpoint);
        this.eventSource.addEventListener('message', handleMessage);

        // Set up timeout
        const timeout = setTimeout(() => {
          if (!this.isConnected()) {
            this.disconnect();
            reject(new Error('SSE connection timeout'));
          }
        }, this.options.timeout);

        // Clear timeout on successful connection
        this.eventSource.addEventListener('open', () => {
          clearTimeout(timeout);
        });

      } catch (error) {
        reject(error);
      }
    });
  }

  async send(message: JsonRpcMessage): Promise<void> {
    if (!this.messageUrl) {
      throw new Error('SSE transport not connected - no message URL');
    }

    const response = await fetch(this.messageUrl, {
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
    if (this.eventSource) {
      this.eventSource.close();
      this.eventSource = null;
    }
    this.messageUrl = null;
    this.emitDisconnect();
  }

  isConnected(): boolean {
    return (
      this.eventSource?.readyState === EventSource.OPEN &&
      this.messageUrl !== null
    );
  }
}