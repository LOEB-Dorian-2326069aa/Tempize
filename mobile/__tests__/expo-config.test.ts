import config from '../app.json';
import packageJson from '../package.json';
import { describe, expect, it } from 'vitest';

describe('Expo app configuration', () => {
  it('declares every configured plugin as a dependency', () => {
    const dependencyNames = new Set([
      ...Object.keys(packageJson.dependencies ?? {}),
      ...Object.keys(packageJson.devDependencies ?? {}),
    ]);

    for (const plugin of config.expo.plugins ?? []) {
      const packageName =
        typeof plugin === 'string'
          ? plugin
          : plugin.find((value): value is string => typeof value === 'string');

      expect(packageName).toBeDefined();
      if (packageName) {
        expect(dependencyNames.has(packageName)).toBe(true);
      }
    }
  });
});
