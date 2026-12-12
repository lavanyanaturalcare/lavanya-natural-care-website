import { maskSensitiveData } from './security';

export type LogLevel = 'info' | 'warn' | 'error';

export interface StructuredLogEntry {
  timestamp: string;
  level: LogLevel;
  context: string;
  message: string;
  meta?: Record<string, unknown>;
}

/**
 * Structured logger that masks potential PII (emails/phones) before emitting
 * operational telemetry to the console.
 */
export function logAppEvent(
  level: LogLevel,
  context: string,
  message: string,
  meta?: Record<string, unknown>
): StructuredLogEntry {
  const entry: StructuredLogEntry = {
    timestamp: new Date().toISOString(),
    level,
    context,
    message: maskSensitiveData(message),
    ...(meta ? { meta } : {})
  };

  if (level === 'error') {
    console.error(`[ONZ:${entry.context}]`, entry.message, entry.meta || '');
  } else if (level === 'warn') {
    console.warn(`[ONZ:${entry.context}]`, entry.message, entry.meta || '');
  }

  return entry;
}
