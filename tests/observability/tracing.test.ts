import { TraceProvider } from '../../src/observability/tracing';
import { trace, context } from '@opentelemetry/api';

describe('OpenTelemetry Tracing', () => {
  let provider: TraceProvider;

  beforeAll(() => {
    provider = new TraceProvider('aegis-x-test-service');
    provider.start();
  });

  afterAll(async () => {
    await provider.stop();
  });

  test('Should create and end a trace span correctly', (done) => {
    const tracer = trace.getTracer('test-tracer');
    
    tracer.startActiveSpan('test-span', (span) => {
      expect(span.isRecording()).toBe(true);
      
      // Simulate some work
      setTimeout(() => {
        span.setAttribute('test.attribute', 'value');
        span.end();
        expect(span.isRecording()).toBe(false);
        done();
      }, 10);
    });
  });
});
