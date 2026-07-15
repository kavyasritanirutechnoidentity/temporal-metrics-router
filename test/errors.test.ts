import { test, assertEqual, assertTrue } from './harness';
import {
  AuthenticationError,
  ConfigurationError,
  InvalidVendorError,
  MetricsRouterError,
  RegistrationError,
  ValidationError,
} from '../src';

test('errors: custom errors extend MetricsRouterError', () => {
  const errors = [
    new AuthenticationError('auth missing'),
    new ConfigurationError('bad config'),
    new InvalidVendorError('unknown vendor'),
    new RegistrationError('already registered'),
    new ValidationError('invalid'),
  ];
  for (const error of errors) {
    assertEqual(error instanceof MetricsRouterError, true);
    assertEqual(error instanceof Error, true);
  }
});

test('errors: error names are class names', () => {
  const error = new ValidationError('bad input');
  assertEqual(error.name, 'ValidationError');
});

test('errors: preserve cause when provided', () => {
  const cause = new Error('inner error');
  const error = new ConfigurationError('outer', cause);
  assertEqual(error.cause, cause);
});

test('assertTrue helper is available', () => {
  assertTrue(true);
});
