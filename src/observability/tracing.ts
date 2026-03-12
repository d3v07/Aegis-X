import { NodeSDK } from '@opentelemetry/sdk-node';
import { ConsoleSpanExporter } from '@opentelemetry/sdk-trace-base';
import { trace, Tracer } from '@opentelemetry/api';

export class TraceProvider {
  private sdk: NodeSDK;
  private isStarted: boolean = false;

  constructor(serviceName: string) {
    this.sdk = new NodeSDK({
      serviceName: serviceName,
      traceExporter: new ConsoleSpanExporter(),
    });
  }

  start() {
    if (!this.isStarted) {
      this.sdk.start();
      this.isStarted = true;
    }
  }

  getTracer(name: string): Tracer {
    return trace.getTracer(name);
  }

  async stop() {
    if (this.isStarted) {
      await this.sdk.shutdown();
      this.isStarted = false;
    }
  }
}

// Export a singleton instance for ease of use across the application
export const globalTracer = new TraceProvider('aegis-x-api');