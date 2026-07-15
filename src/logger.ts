export interface Logger {
  debug(message: string, ...meta: unknown[]): void;
  info(message: string, ...meta: unknown[]): void;
  warn(message: string, ...meta: unknown[]): void;
  error(message: string, ...meta: unknown[]): void;
}

/**
 * A no-op logger for environments where output must be silent.
 */
export class NoopLogger implements Logger {
  debug() {}
  info() {}
  warn() {}
  error() {}
}

/**
 * Simple console logger that prefixes messages with a level tag.
 */
export class ConsoleLogger implements Logger {
  constructor(private readonly namespace = '@kavyasritaniru/metrics-router') {}

  private log(level: string, message: string, meta: unknown[]): void {
    const prefix = `[${this.namespace}] ${level.toUpperCase()}:`;
    if (meta.length) {
      console.log(prefix, message, ...meta);
    } else {
      console.log(prefix, message);
    }
  }

  debug(message: string, ...meta: unknown[]): void {
    this.log('debug', message, meta);
  }
  info(message: string, ...meta: unknown[]): void {
    this.log('info', message, meta);
  }
  warn(message: string, ...meta: unknown[]): void {
    this.log('warn', message, meta);
  }
  error(message: string, ...meta: unknown[]): void {
    this.log('error', message, meta);
  }
}

export const defaultLogger = new ConsoleLogger();
