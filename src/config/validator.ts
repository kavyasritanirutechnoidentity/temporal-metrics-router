import { resolvedConfigSchema } from './schemas';
import type { ResolvedConfig } from '../types';
import { ValidationError } from '../errors';

export function validateAndNormalizeConfig(config: unknown): ResolvedConfig {
  try {
    return resolvedConfigSchema.parse(config) as ResolvedConfig;
  } catch (cause) {
    throw new ValidationError(`Configuration validation failed: ${(cause as Error).message}`, cause);
  }
}
