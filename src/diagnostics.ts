import type { DiagnosticsSnapshot } from './types';
import { VERSION } from './version';

export interface Diagnostics {
  recordInitialization(startedAt: number): void;
  recordConfigLoad(durationMs: number): void;
  recordValidationFailure(): void;
  recordPluginRegistration(count: number): void;
  setSelectedVendor(vendor: string): void;
  snapshot(): DiagnosticsSnapshot;
}

export class DefaultDiagnostics implements Diagnostics {
  private initializedAt = new Date().toISOString();
  private initDurationMs = 0;
  private configLoadDurationMs = 0;
  private validationFailures = 0;
  private registeredPluginCount = 0;
  private selectedVendor = 'unknown';

  recordInitialization(startedAt: number): void {
    this.initDurationMs = Date.now() - startedAt;
    this.initializedAt = new Date().toISOString();
  }

  recordConfigLoad(durationMs: number): void {
    this.configLoadDurationMs = durationMs;
  }

  recordValidationFailure(): void {
    this.validationFailures += 1;
  }

  recordPluginRegistration(count: number): void {
    this.registeredPluginCount = count;
  }

  setSelectedVendor(vendor: string): void {
    this.selectedVendor = vendor;
  }

  snapshot(): DiagnosticsSnapshot {
    return {
      initializedAt: this.initializedAt,
      initDurationMs: this.initDurationMs,
      selectedVendor: this.selectedVendor,
      configurationLoadDurationMs: this.configLoadDurationMs,
      validationFailures: this.validationFailures,
      registeredPluginCount: this.registeredPluginCount,
      version: VERSION,
    };
  }
}
