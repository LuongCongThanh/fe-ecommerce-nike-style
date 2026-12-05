// @vitest-environment node
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

import { afterEach, beforeEach, describe, expect, it } from 'vitest';

import {
  formatMegabytes,
  measureModel,
  parseArgs,
  readGlbJson,
  renderMetric,
  summarizeGltf,
  textureSteps,
  UASTC_SLOTS,
  type MeasureRow,
} from './measure-3d-assets';

function padded(bytes: Uint8Array, fill: number): Uint8Array {
  const length = Math.ceil(bytes.byteLength / 4) * 4;
  const out = new Uint8Array(length).fill(fill);
  out.set(bytes);
  return out;
}

/** A GLB v2 file: header, JSON chunk, optional BIN chunk. */
function glb(json: object, bin?: Uint8Array): Uint8Array {
  const jsonChunk = padded(new TextEncoder().encode(JSON.stringify(json)), 0x20);
  const binChunk = bin ? padded(bin, 0) : undefined;
  const total = 12 + 8 + jsonChunk.byteLength + (binChunk ? 8 + binChunk.byteLength : 0);
  const out = new Uint8Array(total);
  const view = new DataView(out.buffer);
  view.setUint32(0, 0x46546c67, true);
  view.setUint32(4, 2, true);
  view.setUint32(8, total, true);
  view.setUint32(12, jsonChunk.byteLength, true);
  view.setUint32(16, 0x4e4f534a, true);
  out.set(jsonChunk, 20);
  if (binChunk) {
    const at = 20 + jsonChunk.byteLength;
    view.setUint32(at, binChunk.byteLength, true);
    view.setUint32(at + 4, 0x004e4942, true);
    out.set(binChunk, at + 8);
  }
  return out;
}

/** One triangle in a mesh named "ve" with a material named "vai". */
function triangleGlb(): Uint8Array {
  const positions = new Float32Array([0, 0, 0, 1, 0, 0, 0, 1, 0]);
  return glb(
    {
      asset: { version: '2.0' },
      scene: 0,
      scenes: [{ nodes: [0] }],
      nodes: [{ mesh: 0, name: 've' }],
      meshes: [{ name: 've', primitives: [{ attributes: { POSITION: 0 }, material: 0 }] }],
      materials: [{ name: 'vai', pbrMetallicRoughness: { baseColorFactor: [0.12, 0.12, 0.13, 1] } }],
      accessors: [{ bufferView: 0, componentType: 5126, count: 3, type: 'VEC3', min: [0, 0, 0], max: [1, 1, 0] }],
      bufferViews: [{ buffer: 0, byteLength: positions.byteLength }],
      buffers: [{ byteLength: positions.byteLength }],
    },
    new Uint8Array(positions.buffer),
  );
}

function row(overrides: Partial<MeasureRow>): MeasureRow {
  return { model: 'Vest', variant: 'original', bytes: 4_000_000, gzipBytes: 3_000_000, namesKept: true, extensions: [], ...overrides };
}

describe('parseArgs', () => {
  it('reads model paths and the output file', () => {
    expect(parseArgs(['vest.glb', '--out', 'metric.md', 'quan.gltf'])).toEqual({ inputs: ['vest.glb', 'quan.gltf'], out: 'metric.md' });
  });

  it('measures the sample models when no path is given', () => {
    expect(parseArgs([])).toEqual({ inputs: [], out: undefined });
  });

  it.each([[['--out']], [['--out', '--other']]])('rejects --out without a path: %j', (argv) => {
    expect(() => parseArgs(argv)).toThrow('--out needs a file path.');
  });

  it('rejects an unknown option and prints the usage', () => {
    expect(() => parseArgs(['--level', '4'])).toThrow(/Unknown option --level\. Usage: pnpm measure:3d/);
  });
});

describe('textureSteps', () => {
  it('only measures WebP when KTX-Software is missing', () => {
    expect(textureSteps(false).map((step) => step.variant)).toEqual(['meshopt+webp']);
  });

  it('encodes data maps as UASTC before colour maps as ETC1S, like gltf-transform optimize', () => {
    const ktx = textureSteps(true).find((step) => step.variant === 'meshopt+ktx2');

    expect(ktx?.commands).toEqual([
      ['uastc', 'IN', 'TMP', '--slots', UASTC_SLOTS, '--level', '4', '--rdo', '--rdo-lambda', '4'],
      ['etc1s', 'TMP', 'TMP2'],
      ['meshopt', 'TMP2', 'OUT'],
    ]);
  });

  it.each([false, true])('runs meshopt last in every variant, so no later step drops it (KTX-Software: %s)', (hasKtx) => {
    expect(textureSteps(hasKtx).map((step) => step.commands.at(-1))).toEqual(
      textureSteps(hasKtx).map(() => expect.arrayContaining(['meshopt', 'OUT'])),
    );
  });

  it('never runs a step that merges meshes or materials', () => {
    const commands = textureSteps(true).flatMap((step) => step.commands.map((command) => command[0]));

    expect(commands.filter((name) => ['optimize', 'join', 'palette', 'flatten'].includes(name ?? ''))).toEqual([]);
  });
});

describe('readGlbJson', () => {
  it('returns the JSON chunk of a GLB file', () => {
    expect(readGlbJson(glb({ asset: { version: '2.0' }, meshes: [{ name: 've' }] }))).toEqual({
      asset: { version: '2.0' },
      meshes: [{ name: 've' }],
    });
  });

  it('rejects a file that is not GLB', () => {
    expect(() => readGlbJson(new TextEncoder().encode('{"asset":{"version":"2.0"}} padding'))).toThrow('Not a GLB file: wrong magic.');
  });

  it('rejects a file shorter than the header', () => {
    expect(() => readGlbJson(new Uint8Array(8))).toThrow('Not a GLB file: shorter than the 20-byte header.');
  });

  it('rejects a GLB whose first chunk is not JSON', () => {
    const bytes = glb({ asset: { version: '2.0' } });
    new DataView(bytes.buffer).setUint32(16, 0x004e4942, true);

    expect(() => readGlbJson(bytes)).toThrow('The first GLB chunk is not JSON.');
  });
});

describe('summarizeGltf', () => {
  it('lists mesh and material names in order and sorted extensions', () => {
    expect(
      summarizeGltf({
        meshes: [{ name: 'than' }, {}],
        materials: [{ name: 'vai' }],
        extensionsUsed: ['KHR_texture_basisu', 'EXT_meshopt_compression'],
      }),
    ).toEqual({ meshes: ['than', ''], materials: ['vai'], extensions: ['EXT_meshopt_compression', 'KHR_texture_basisu'] });
  });
});

describe('formatMegabytes', () => {
  it.each([
    [3_845_325, '3,85'],
    [2_000_000, '2,00'],
    [0, '0,00'],
    [4_999, '0,00'],
    [5_000, '0,01'],
  ])('%d bytes → %s MB', (bytes, expected) => {
    expect(formatMegabytes(bytes)).toBe(expected);
  });
});

describe('renderMetric', () => {
  it('shows size against the original, kept names and the decoders a variant needs', () => {
    const table = renderMetric(
      [
        row({}),
        row({
          variant: 'meshopt+ktx2',
          bytes: 1_000_000,
          gzipBytes: 900_000,
          extensions: ['EXT_meshopt_compression', 'KHR_materials_sheen', 'KHR_texture_basisu'],
        }),
      ],
      true,
    );

    expect(table).toContain('| Vest | Gốc | 4,00 | 3,00 | 100 % | giữ nguyên | — |');
    expect(table).toContain(
      '| Vest | Meshopt + KTX2 (UASTC dữ liệu, ETC1S màu) | 1,00 | 0,90 | 25 % | giữ nguyên | `EXT_meshopt_compression`, `KHR_texture_basisu` |',
    );
  });

  it('flags a variant that changed mesh or material names', () => {
    expect(renderMetric([row({}), row({ variant: 'meshopt', namesKept: false })], true)).toContain('| **đổi** |');
  });

  it('says KTX2 was not measured when KTX-Software is missing', () => {
    expect(renderMetric([row({})], false)).toContain('Không có `ktx` (KTX-Software ≥ 4.3) trên PATH: chưa đo bước KTX2.');
  });
});

describe('measureModel', () => {
  let dir: string;

  beforeEach(() => {
    dir = mkdtempSync(join(tmpdir(), 'measure-3d-test-'));
  });

  afterEach(() => rmSync(dir, { recursive: true, force: true }));

  it('runs the real CLI and keeps mesh and material names through meshopt and WebP', () => {
    const input = join(dir, 'tam-giac.glb');
    writeFileSync(input, triangleGlb());

    const rows = measureModel(input, { hasKtx: false });

    expect(rows.map((measured) => [measured.model, measured.variant, measured.namesKept])).toEqual([
      ['tam-giac', 'original', true],
      ['tam-giac', 'meshopt', true],
      ['tam-giac', 'meshopt+webp', true],
    ]);
    expect(rows.slice(1).map((measured) => measured.extensions.includes('EXT_meshopt_compression'))).toEqual([true, true]);
  }, 60_000);
});
