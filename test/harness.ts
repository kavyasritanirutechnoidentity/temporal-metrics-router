import { test as vitestTest, expect } from 'vitest';

export const test = vitestTest;

export function assertEqual<T>(actual: T, expected: T, msg?: string) {
  expect(actual).toEqual(expected);
}

export function assertTrue(value: unknown, msg?: string) {
  expect(value).toBeTruthy();
}

export function assertThrows(fn: () => void, matcher?: string | RegExp, msg?: string) {
  if (matcher) {
    expect(fn).toThrow(matcher);
  } else {
    expect(fn).toThrow();
  }
}
