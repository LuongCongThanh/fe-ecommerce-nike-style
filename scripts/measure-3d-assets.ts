import { execFileSync, spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { basename, dirname, extname, isAbsolute, join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { gzipSync } from 'node:zlib';

/** Khronos glTF-Sample-Assets commit the sample models are pinned to (same commit as docs/supporting/research/3d/references.md). */
export const SAMPLE_COMMIT = 'e124e8d8d7330a5372bc2b4d00d39a4a9d7997ea';

export type SampleModel = { name: string; license: string; entry: string; files: readonly string[] };

/** CC0 models measured when no file is given: a fabric-covered chair and a draped cloth. */
export const SAMPLE_MODELS: readonly SampleModel[] = [
  { name: 'SheenChair', license: 'CC0-1.0', entry: 'glTF-Binary/SheenChair.glb', files: ['glTF-Binary/SheenChair.glb'] },
  {
    name: 'SheenCloth',
    license: 'CC0-1.0',
    entry: 'glTF/SheenCloth.gltf',
    files: [
      'glTF/SheenCloth.gltf',
      'glTF/SheenCloth.bin',
      'glTF/SheenCloth_AO.jpg',
      'glTF/technicalFabricSmall_basecolor_256.png',
      'glTF/technicalFabricSmall_normal_256.png',
      'glTF/technicalFabricSmall_orm_256.png',
      'glTF/technicalFabricSmall_sheen_256.png',
    ],
  },
];

/** Texture slots that hold data rather than colour; `gltf-transform optimize` encodes them as UASTC and the rest as ETC1S. */
export const UASTC_SLOTS = '{normalTexture,occlusionTexture,metallicRoughnessTexture}';

export type Variant = 'original' | 'meshopt' | 'meshopt+webp' | 'meshopt+ktx2';

/** One compressed output: the CLI commands that turn the original file into it. `IN`, `TMP`, `TMP2` and `OUT` are replaced by real paths. */
export type TextureStep = { variant: Variant; commands: readonly (readonly string[])[] };

export type Args = { inputs: string[]; out: string | undefined };

export function parseArgs(argv: readonly string[]): Args {
  const inputs: string[] = [];
  let out: string | undefined;
  for (let index = 0; index < argv.length; index += 1) {
    const arg = argv[index] ?? '';
    if (arg === '--out') {
      const value = argv[index + 1];
      if (!value || value.startsWith('--')) throw new Error('--out needs a file path.');
      out = value;
      index += 1;
    } else if (arg.startsWith('--')) {
      throw new Error(`Unknown option ${arg}. Usage: pnpm measure:3d [model.glb|model.gltf ...] [--out metric.md]`);
    } else {
      inputs.push(arg);
    }
  }
  return { inputs, out };
}

/**
 * Texture compression variants. Textures are compressed first and meshopt runs last: a later CLI step rewrites the file
 * without `EXT_meshopt_compression`. Each command is one CLI step, never `optimize`: its default join, palette and
 * flatten steps merge meshes and materials and lose the names the Trình thiết kế 3D swaps by.
 */
export function textureSteps(hasKtx: boolean): TextureStep[] {
  const steps: TextureStep[] = [
    {
      variant: 'meshopt+webp',
      commands: [
        ['webp', 'IN', 'TMP'],
        ['meshopt', 'TMP', 'OUT'],
      ],
    },
  ];
  if (hasKtx) {
    steps.push({
      variant: 'meshopt+ktx2',
      commands: [
        ['uastc', 'IN', 'TMP', '--slots', UASTC_SLOTS, '--level', '4', '--rdo', '--rdo-lambda', '4'],
        ['etc1s', 'TMP', 'TMP2'],
        ['meshopt', 'TMP2', 'OUT'],
      ],
    });
  }
  return steps;
}

type GltfJson = {
  meshes?: { name?: string }[];
  materials?: { name?: string }[];
  images?: { mimeType?: string; uri?: string }[];
  extensionsUsed?: string[];
};

const GLB_MAGIC = 0x46546c67; // "glTF"
const JSON_CHUNK = 0x4e4f534a; // "JSON"

/** The JSON chunk of a binary glTF (GLB v2) file. */
export function readGlbJson(bytes: Uint8Array): GltfJson {
  if (bytes.byteLength < 20) throw new Error('Not a GLB file: shorter than the 20-byte header.');
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  if (view.getUint32(0, true) !== GLB_MAGIC) throw new Error('Not a GLB file: wrong magic.');
  if (view.getUint32(4, true) !== 2) throw new Error('Only GLB version 2 is supported.');
  const chunkLength = view.getUint32(12, true);
  if (view.getUint32(16, true) !== JSON_CHUNK) throw new Error('The first GLB chunk is not JSON.');
  return JSON.parse(new TextDecoder().decode(bytes.subarray(20, 20 + chunkLength))) as GltfJson;
}

export type GltfSummary = { meshes: string[]; materials: string[]; extensions: string[] };

export function summarizeGltf(json: GltfJson): GltfSummary {
  return {
    meshes: (json.meshes ?? []).map((mesh) => mesh.name ?? ''),
    materials: (json.materials ?? []).map((material) => material.name ?? ''),
    extensions: [...(json.extensionsUsed ?? [])].sort(),
  };
}

export type MeasureRow = {
  model: string;
  variant: Variant;
  bytes: number;
  gzipBytes: number;
  /** Mesh and material names equal the original file's, in the same order. */
  namesKept: boolean;
  extensions: string[];
};

/** Decimal megabytes with two decimals and a comma, as the Vietnamese docs write them (3 845 325 → "3,85"). */
export function formatMegabytes(bytes: number): string {
  return (bytes / 1_000_000).toFixed(2).replace('.', ',');
}

const VARIANT_LABEL: Record<Variant, string> = {
  original: 'Gốc',
  meshopt: 'Meshopt',
  'meshopt+webp': 'Meshopt + WebP',
  'meshopt+ktx2': 'Meshopt + KTX2 (UASTC dữ liệu, ETC1S màu)',
};

export function renderMetric(rows: readonly MeasureRow[], hasKtx: boolean): string {
  const lines = [
    '| Model | Bước | File (MB) | Gzip (MB) | So với gốc | Tên mesh/material | Extension cần decoder |',
    '| --- | --- | --- | --- | --- | --- | --- |',
  ];
  for (const row of rows) {
    const original = rows.find((candidate) => candidate.model === row.model && candidate.variant === 'original');
    const ratio = original ? `${Math.round((row.bytes / original.bytes) * 100)} %` : '—';
    const decoders = row.extensions.filter(
      (name) => name === 'EXT_meshopt_compression' || name === 'KHR_texture_basisu' || name === 'EXT_texture_webp',
    );
    lines.push(
      `| ${row.model} | ${VARIANT_LABEL[row.variant]} | ${formatMegabytes(row.bytes)} | ${formatMegabytes(row.gzipBytes)} | ${ratio} | ${row.namesKept ? 'giữ nguyên' : '**đổi**'} | ${decoders.length > 0 ? decoders.map((name) => `\`${name}\``).join(', ') : '—'} |`,
    );
  }
  if (!hasKtx) lines.push('', 'Không có `ktx` (KTX-Software ≥ 4.3) trên PATH: chưa đo bước KTX2.');
  return `${lines.join('\n')}\n`;
}

const CLI = join(import.meta.dirname, '..', 'node_modules', '@gltf-transform', 'cli', 'bin', 'cli.js');

function runCli(args: readonly string[]): void {
  // `process.execPath` + cli.js chạy giống nhau trên Windows, không phụ thuộc shim `.cmd`.
  execFileSync(process.execPath, [CLI, ...args], { stdio: ['ignore', 'ignore', 'pipe'] });
}

export function hasKtxTool(): boolean {
  return spawnSync('ktx', ['--version'], { stdio: 'ignore' }).status === 0;
}

function rowFor(model: string, variant: Variant, file: string, reference: GltfSummary | undefined): MeasureRow & { summary: GltfSummary } {
  const bytes = readFileSync(file);
  const summary = summarizeGltf(readGlbJson(bytes));
  const namesKept = reference
    ? JSON.stringify([summary.meshes, summary.materials]) === JSON.stringify([reference.meshes, reference.materials])
    : true;
  return { model, variant, bytes: bytes.byteLength, gzipBytes: gzipSync(bytes).byteLength, namesKept, extensions: summary.extensions, summary };
}

/** Runs every step on one model in a temporary folder and returns one row per variant. */
export function measureModel(input: string, options: { name?: string; hasKtx: boolean }): MeasureRow[] {
  const model = options.name ?? basename(input, extname(input));
  const work = mkdtempSync(join(tmpdir(), 'measure-3d-'));
  try {
    const original = join(work, 'original.glb');
    const meshopt = join(work, 'meshopt.glb');
    runCli(['copy', input, original]);
    runCli(['meshopt', original, meshopt]);
    const first = rowFor(model, 'original', original, undefined);
    const rows: MeasureRow[] = [first, rowFor(model, 'meshopt', meshopt, first.summary)];
    for (const step of textureSteps(options.hasKtx)) {
      const output = join(work, `${step.variant}.glb`);
      const paths: Record<string, string> = {
        IN: original,
        TMP: join(work, `${step.variant}.1.glb`),
        TMP2: join(work, `${step.variant}.2.glb`),
        OUT: output,
      };
      for (const command of step.commands) runCli(command.map((part) => paths[part] ?? part));
      rows.push(rowFor(model, step.variant, output, first.summary));
    }
    return rows.map(({ model: name, variant, bytes, gzipBytes, namesKept, extensions }) => ({
      model: name,
      variant,
      bytes,
      gzipBytes,
      namesKept,
      extensions,
    }));
  } finally {
    rmSync(work, { recursive: true, force: true });
  }
}

const SAMPLE_DIR = join(import.meta.dirname, '..', '.cache', '3d-samples', SAMPLE_COMMIT);

async function downloadSample(sample: SampleModel): Promise<string> {
  const base = `https://raw.githubusercontent.com/KhronosGroup/glTF-Sample-Assets/${SAMPLE_COMMIT}/Models/${sample.name}`;
  for (const file of sample.files) {
    const target = join(SAMPLE_DIR, sample.name, file);
    if (existsSync(target)) continue;
    const response = await fetch(`${base}/${file}`);
    if (!response.ok) throw new Error(`Download failed (${response.status}): ${base}/${file}`);
    mkdirSync(dirname(target), { recursive: true });
    writeFileSync(target, Buffer.from(await response.arrayBuffer()));
  }
  return join(SAMPLE_DIR, sample.name, sample.entry);
}

async function main(): Promise<void> {
  const args = parseArgs(process.argv.slice(2));
  const hasKtx = hasKtxTool();
  const targets =
    args.inputs.length > 0
      ? args.inputs.map((input) => ({ path: resolve(input), name: undefined }))
      : await Promise.all(SAMPLE_MODELS.map(async (sample) => ({ path: await downloadSample(sample), name: sample.name })));
  const rows = targets.flatMap((target) => measureModel(target.path, { name: target.name, hasKtx }));
  const table = renderMetric(rows, hasKtx);
  if (args.out) {
    mkdirSync(dirname(resolve(args.out)), { recursive: true });
    writeFileSync(args.out, table);
  }
  process.stdout.write(table);
}

if (isAbsolute(process.argv[1] ?? '') && import.meta.url === pathToFileURL(process.argv[1] ?? '').href) {
  main().catch((error: unknown) => {
    process.stderr.write(`${error instanceof Error ? error.message : String(error)}\n`);
    process.exitCode = 1;
  });
}
