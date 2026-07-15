/**
 * Zero-dependency test runner. Keeps this library installable/testable
 * without pulling in a test framework as a hard dependency.
 */
type Test = { name: string; fn: () => void };
const tests: Test[] = [];

export function test(name: string, fn: () => void) {
  tests.push({ name, fn });
}

export function assertEqual<T>(actual: T, expected: T, msg?: string) {
  const a = JSON.stringify(actual);
  const e = JSON.stringify(expected);
  if (a !== e) {
    throw new Error(`${msg ?? 'assertEqual failed'}\n  actual:   ${a}\n  expected: ${e}`);
  }
}

export function assertTrue(value: unknown, msg?: string) {
  if (!value) {
    throw new Error(msg ?? 'assertTrue failed');
  }
}

export function assertThrows(fn: () => void, matcher?: string | RegExp, msg?: string) {
  try {
    fn();
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);
    if (matcher) {
      const matches = typeof matcher === 'string' ? message.includes(matcher) : matcher.test(message);
      if (!matches) {
        throw new Error(`${msg ?? 'assertThrows'}: error message did not match.\n  got: ${message}`);
      }
    }
    return;
  }
  throw new Error(msg ?? 'assertThrows: expected function to throw, but it did not');
}

export function runAll() {
  let failed = 0;
  for (const t of tests) {
    try {
      t.fn();
      console.log(`  ok  - ${t.name}`);
    } catch (err) {
      failed++;
      console.error(`  FAIL - ${t.name}`);
      console.error(`         ${err instanceof Error ? err.message : err}`);
    }
  }
  console.log(`\n${tests.length - failed}/${tests.length} passed`);
  if (failed > 0) process.exit(1);
}
