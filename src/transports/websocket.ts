import { JsonRpcMessage } from '../protocol/jsonrpc';
import { BaseTransport, BaseTransportOptions } from './base';

export interface WebSocketTransportOptions extends BaseTransportOptions {
  reconnectInterval?: number;
  heartbeatInterval?: number;
}

export class WebSocketTransport extends BaseTransport {
  private ws: WebSocket | null = null;
  private reconnectTimer: NodeJS.Timeout | null = null;
  private heartbeatTimer: NodeJS.Timeout | null = null;
  private messageQueue: JsonRpcMessage[] = [];
  private isReconnecting = false;
  private wsOptions: Required<WebSocketTransportOptions>;

  constructor(
    private endpoint: string,
    options: WebSocketTransportOptions = {}
  ) {
    super(options);
    this.wsOptions = {
      ...this.options,
      reconnectInterval: 5000,
      heartbeatInterval: 30000,
      ...options,
    };
  }

  async connect(): Promise<void> {
    if (this.isConnected()) {
      return;
    }

    return new Promise((resolve, reject) => {
      try {
        this.ws = new WebSocket(this.endpoint);

        const handleOpen = (): void => {
          this.isReconnecting = false;
          this.startHeartbeat();
          this.flushMessageQueue();
          this.emitConnect();
          resolve();
        };

        const handleMessage = (event: MessageEvent): void => {
          try {
            const message = JSON.parse(event.data) as JsonRpcMessage;
            
            // Handle pong responses to our ping messages
            if ('type' in message && message.type === 'pong') {
              return; // Ignore pong messages
            }
            
            this.emitMessage(message);
          } catch (error) {
            this.emitError(new Error(`Failed to parse WebSocket message: ${error}`));
          }
        };

        const handleError = (): void => {
          const error = new Error('WebSocket connection failed');
          this.emitError(error);
          if (!this.isReconnecting) {
            reject(error);
          }
        };

        const handleClose = (): void => {
          this.stopHeartbeat();
          this.emitDisconnect();
          if (!this.isReconnecting) {
            this.attemptReconnect();
          }
        };

        this.ws.addEventListener('open', handleOpen);
        this.ws.addEventListener('message', handleMessage);
        this.ws.addEventListener('error', handleError);
        this.ws.addEventListener('close', handleClose);

        // Set up connection timeout
        const timeout = setTimeout(() => {
          if (!this.isConnected()) {
            this.disconnect();
            reject(new Error('WebSocket connection timeout'));
          }
        }, this.options.timeout);

        // Clear timeout on successful connection
        this.ws.addEventListener('open', () => {
          clearTimeout(timeout);
        });

      } catch (error) {
        reject(error);
      }
    });
  }

  private startHeartbeat(): void {
    this.stopHeartbeat();
    this.heartbeatTimer = setInterval(() => {
      if (this.ws?.readyState === WebSocket.OPEN) {
        try {
          this.ws.send(JSON.stringify({ type: 'ping' }));
        } catch (error) {
          this.emitError(new Error(`Failed to send heartbeat: ${error}`));
        }
      }
    }, this.wsOptions.heartbeatInterval);
  }

  private stopHeartbeat(): void {
    if (this.heartbeatTimer) {
      clearInterval(this.heartbeatTimer);
      this.heartbeatTimer = null;
    }
  }

  private attemptReconnect(): void {
    if (this.isReconnecting) return;
    
    this.isReconnecting = true;
    this.reconnectTimer = setTimeout(() => {
      this.connect().catch(() => {
        // Continue attempting to reconnect
        this.attemptReconnect();
      });
    }, this.wsOptions.reconnectInterval);
  }

  private flushMessageQueue(): void {
    while (this.messageQueue.length > 0) {
      const message = this.messageQueue.shift();
      if (message) {
        this.send(message).catch((error) => {
          this.emitError(error);
        });
      }
    }
  }

  async send(message: JsonRpcMessage): Promise<void> {
    if (this.ws?.readyState === WebSocket.OPEN) {
      try {
        this.ws.send(JSON.stringify(message));
      } catch (error) {
        throw new Error(`Failed to send WebSocket message: ${error}`);
      }
    } else {
      // Queue message if not connected
      this.messageQueue.push(message);
      throw new Error('WebSocket is not connected');
    }
  }

  disconnect(): void {
    this.isReconnecting = false;
    this.stopHeartbeat();
    
    if (this.reconnectTimer) {
      clearTimeout(this.reconnectTimer);
      this.reconnectTimer = null;
    }
    
    if (this.ws) {
      this.ws.close();
      this.ws = null;
    }
    
    this.messageQueue = [];
    this.emitDisconnect();
  }

  isConnected(): boolean {
    return this.ws?.readyState === WebSocket.OPEN;
  }
}