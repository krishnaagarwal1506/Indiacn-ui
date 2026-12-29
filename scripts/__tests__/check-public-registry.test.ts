import { execFileSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

import { afterEach, describe, expect, it } from 'vitest';

import { checkPublicRegistry, formatFailureMessage } from '@/scripts/check-public-registry.mjs';

const REPO_ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '../..');
const SCRIPT_PATH = resolve(REPO_ROOT, 'scripts/check-public-registry.mjs');
const TEMP_DIRS: string[] = [];

/** Create a minimal, in-sync registry fixture in a temporary directory. */
function createFixture(): string {
  const root = mkdtempSync(join(tmpdir(), 'indiacn-registry-check-'));
  TEMP_DIRS.push(root);

  const buttonSource =
    "export function Button() {\n  return <button type='button'>OK</button>;\n}\n";
  const registry = {
    $schema: 'https://ui.shadcn.com/schema/registry.json',
    name: 'indiacn',
    homepage: 'https://indiacn.in',
    items: [
      {
        name: 'theme',
        type: 'registry:theme',
        title: 'Theme',
        cssVars: { light: { primary: '#4a2bc2' } },
      },
      {
        name: 'button',
        type: 'registry:ui',
        title: 'Button',
        dependencies: ['class-variance-authority'],
        files: [{ path: 'components/ui/button.tsx', type: 'registry:ui' }],
      },
    ],
  };

  mkdirSync(join(root, 'components/ui'), { recursive: true });
  mkdirSync(join(root, 'public/r'), { recursive: true });

  writeFileSync(join(root, 'components/ui/button.tsx'), buttonSource);
  writeFileSync(join(root, 'registry.json'), `${JSON.stringify(registry, null, 2)}\n`);
  writeFileSync(join(root, 'public/r/registry.json'), `${JSON.stringify(registry, null, 2)}\n`);
  writeFileSync(
    join(root, 'public/r/theme.json'),
    `${JSON.stringify(
      {
        $schema: 'https://ui.shadcn.com/schema/registry-item.json',
        ...registry.items[0],
      },
      null,
      2,
    )}\n`,
  );
  writeFileSync(
    join(root, 'public/r/button.json'),
    `${JSON.stringify(
      {
        $schema: 'https://ui.shadcn.com/schema/registry-item.json',
        ...registry.items[1],
        files: [{ path: 'components/ui/button.tsx', content: buttonSource, type: 'registry:ui' }],
      },
      null,
      2,
    )}\n`,
  );

  return root;
}

afterEach(() => {
  while (TEMP_DIRS.length > 0) {
    const dir = TEMP_DIRS.pop();
    if (dir) rmSync(dir, { recursive: true, force: true });
  }
});

describe('checkPublicRegistry', () => {
  it('passes when public/r matches registry.json and component sources', () => {
    const root = createFixture();
    const result = checkPublicRegistry(root);

    expect(result.problems).toEqual([]);
    expect(result.itemsChecked).toBe(2);
    expect(result.filesChecked).toBe(1);
  });

  it('fails when a component source file changes without rebuilding public/r', () => {
    const root = createFixture();
    writeFileSync(
      join(root, 'components/ui/button.tsx'),
      "export function Button() {\n  return <button type='button'>Updated</button>;\n}\n",
    );

    const result = checkPublicRegistry(root);
    expect(result.problems).toEqual([
      'public/r/button.json: components/ui/button.tsx differs from source',
    ]);
    expect(formatFailureMessage(result.problems)).toContain('npm run registry:build');
  });

  it('fails when source formatting drifts after public/r was generated', () => {
    const root = createFixture();
    writeFileSync(
      join(root, 'components/ui/button.tsx'),
      "export function Button() {\n  return <button type='button'>OK</button>;\n}\n\n",
    );

    const result = checkPublicRegistry(root);
    expect(result.problems).toEqual([
      'public/r/button.json: components/ui/button.tsx differs from source',
    ]);
  });

  it('fails when theme or item metadata in registry.json drifts from public/r', () => {
    const root = createFixture();
    const updatedRegistry = {
      $schema: 'https://ui.shadcn.com/schema/registry.json',
      name: 'indiacn',
      homepage: 'https://indiacn.in',
      items: [
        {
          name: 'theme',
          type: 'registry:theme',
          title: 'Theme',
          cssVars: { light: { primary: '#3d239f' } },
        },
        {
          name: 'button',
          type: 'registry:ui',
          title: 'Button',
          dependencies: ['class-variance-authority'],
          files: [{ path: 'components/ui/button.tsx', type: 'registry:ui' }],
        },
      ],
    };
    writeFileSync(join(root, 'registry.json'), `${JSON.stringify(updatedRegistry, null, 2)}\n`);

    const result = checkPublicRegistry(root);
    expect(result.problems).toContain('public/r/registry.json: differs from registry.json');
    expect(result.problems).toContain('public/r/theme.json: "cssVars" differs from registry.json');
  });

  it('fails when a registry item is missing from public/r', () => {
    const root = createFixture();
    rmSync(join(root, 'public/r/button.json'));

    const result = checkPublicRegistry(root);
    expect(result.problems).toEqual(['public/r/button.json: missing']);
  });

  it('fails when a stale json file remains in public/r', () => {
    const root = createFixture();
    writeFileSync(join(root, 'public/r/removed-widget.json'), '{}\n');

    const result = checkPublicRegistry(root);
    expect(result.problems).toEqual(['public/r/removed-widget.json: not listed in registry.json']);
  });

  it('fails when a removed field or malformed json remains in public/r', () => {
    const root = createFixture();
    writeFileSync(join(root, 'public/r/theme.json'), '{ not valid json\n');
    writeFileSync(
      join(root, 'public/r/button.json'),
      `${JSON.stringify(
        {
          $schema: 'https://ui.shadcn.com/schema/registry-item.json',
          name: 'button',
          type: 'registry:ui',
          title: 'Button',
          dependencies: ['class-variance-authority'],
          description: 'stale field removed from registry.json',
          files: [
            {
              path: 'components/ui/button.tsx',
              content:
                "export function Button() {\n  return <button type='button'>OK</button>;\n}\n",
              type: 'registry:ui',
            },
          ],
        },
        null,
        2,
      )}\n`,
    );

    const result = checkPublicRegistry(root);
    expect(result.problems).toContainEqual(
      expect.stringMatching(/^public\/r\/theme\.json: invalid JSON/),
    );
    expect(result.problems).toContain(
      'public/r/button.json: "description" differs from registry.json',
    );
  });

  it('treats CRLF line endings in checked-out source files as matching LF registry output', () => {
    const root = createFixture();
    writeFileSync(
      join(root, 'components/ui/button.tsx'),
      "export function Button() {\r\n  return <button type='button'>OK</button>;\r\n}\r\n",
    );

    const result = checkPublicRegistry(root);
    expect(result.problems).toEqual([]);
  });

  it('passes against the repository itself via the CLI entrypoint', () => {
    const output = execFileSync(process.execPath, [SCRIPT_PATH], { encoding: 'utf8' });
    expect(output).toMatch(/published registry items .* match their sources\./);
  });
});
