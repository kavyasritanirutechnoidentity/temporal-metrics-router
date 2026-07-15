import { test, assertEqual } from './harness';
import { DefaultDiagnostics } from '../src';

test('diagnostics: tracks init and config load times', () => {
  const d = new DefaultDiagnostics();
  const start = Date.now();
  d.recordConfigLoad(12);
  d.recordInitialization(start);
  const snapshot = d.snapshot();

  assertEqual(snapshot.configurationLoadDurationMs, 12);
  assertEqual(snapshot.initDurationMs >= 0, true);
  assertEqual(snapshot.validationFailures, 0);
  assertEqual(snapshot.registeredPluginCount, 0);
  assertEqual(snapshot.selectedVendor, 'unknown');
  assertEqual(snapshot.version, '0.1.0');
});

test('diagnostics: records validation failures and plugin count', () => {
  const d = new DefaultDiagnostics();
  d.recordValidationFailure();
  d.recordValidationFailure();
  d.recordPluginRegistration(3);
  d.setSelectedVendor('datadog');

  const snapshot = d.snapshot();
  assertEqual(snapshot.validationFailures, 2);
  assertEqual(snapshot.registeredPluginCount, 3);
  assertEqual(snapshot.selectedVendor, 'datadog');
});
