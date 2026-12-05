'use client';

import { useCallback, useEffect, useRef, useState } from 'react';

import { OrbitControls } from '@react-three/drei';
import type { RootState } from '@react-three/fiber';
import { Canvas, useThree } from '@react-three/fiber';
import type { Group, Material, Object3D, Texture, WebGLRenderer } from 'three';
import { Box3, Mesh, MeshPhysicalMaterial, NeutralToneMapping, PMREMGenerator, Vector3 } from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { MeshoptDecoder } from 'three/examples/jsm/libs/meshopt_decoder.module.js';
import type { GLTF } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';

import type { Viewer3DMaterialChoice } from '@/app/[locale]/(shop)/products/_lib/components/detail/viewer3dMaterials';
import { materialIndexForVariant } from '@/app/[locale]/(shop)/products/_lib/components/detail/viewer3dMaterials';

/**
 * Prototype (ticket 73) 3D Viewer canvas. Loaded only through `next/dynamic` from
 * `Viewer3DPrototypeGallery`, and mounted only after the buyer presses "Xem 3D".
 *
 * The model is fetched with three's `GLTFLoader` directly rather than drei's `useGLTF`, so the
 * prototype sees byte progress, a real error (for retry) and owns disposal: drei's cache would keep
 * the parsed model and its textures alive after the viewer closes. No Draco (drei points the decoder
 * at a CDN); Meshopt is bundled. Lighting is RoomEnvironment (procedural, no HDR download) with
 * NeutralToneMapping, so fabric colours are not pushed around by a filmic curve.
 */

const KEY_ROTATE_STEP = Math.PI / 12;

interface PrototypeStats {
  readonly memory: () => WebGLRenderer['info']['memory'];
  readonly render: () => WebGLRenderer['info']['render'];
}

/** Read by the prototype's measurement script only; removed on unmount. */
interface WindowWithPrototypeStats extends Window {
  viewer3dPrototype?: PrototypeStats;
}

const ignore = (): void => undefined;

export interface Viewer3DPrototypeCanvasProps {
  readonly modelUrl: string;
  readonly choice: Viewer3DMaterialChoice;
  readonly reducedMotion: boolean;
  readonly label: string;
  readonly onLoaded: () => void;
  readonly onFailed: () => void;
  readonly onProgress: (loadedBytes: number, totalBytes: number | null) => void;
}

interface VariantsFileExtension {
  readonly variants: ReadonlyArray<{ readonly name: string }>;
}

interface MeshVariantsExtension {
  readonly mappings: ReadonlyArray<{ readonly material: number; readonly variants: readonly number[] }>;
}

function isMesh(object: Object3D): object is Mesh {
  return object instanceof Mesh;
}

function texturesOf(material: Material): Texture[] {
  return Object.values(material).filter((value): value is Texture => typeof value === 'object' && value !== null && 'isTexture' in value);
}

function disposeMaterial(material: Material): void {
  for (const texture of texturesOf(material)) texture.dispose();
  material.dispose();
}

/** Everything the GPU holds for this model: geometry, every variant material (loaded or not yet shown) and their textures. */
async function disposeModel(gltf: GLTF, tinted: Iterable<Material>): Promise<void> {
  gltf.scene.traverse((object) => {
    if (isMesh(object)) object.geometry.dispose();
  });
  const materials = (await gltf.parser.getDependencies('material')) as Material[];
  for (const material of materials) disposeMaterial(material);
  // A tinted copy shares the source's textures (already disposed); only its own program goes.
  for (const material of tinted) material.dispose();
}

function variantsOf(gltf: GLTF): VariantsFileExtension | undefined {
  const extensions = gltf.userData.gltfExtensions as Record<string, unknown> | undefined;
  return extensions?.KHR_materials_variants as VariantsFileExtension | undefined;
}

function meshVariantsOf(mesh: Mesh): MeshVariantsExtension | undefined {
  const extensions = mesh.userData.gltfExtensions as Record<string, unknown> | undefined;
  return extensions?.KHR_materials_variants as MeshVariantsExtension | undefined;
}

function isFabric(mesh: Mesh): boolean {
  return mesh.name.includes('fabric');
}

function Model({
  modelUrl,
  choice,
  onLoaded,
  onFailed,
  onProgress,
  rotation,
}: Omit<Viewer3DPrototypeCanvasProps, 'reducedMotion' | 'label'> & { readonly rotation: number }) {
  const invalidate = useThree((state) => state.invalidate);
  const [gltf, setGltf] = useState<GLTF | null>(null);
  const groupRef = useRef<Group>(null);
  const tintedRef = useRef(new Map<string, MeshPhysicalMaterial>());
  const applyTokenRef = useRef(0);
  const reportedRef = useRef(false);

  // Callbacks change identity with every parent render; the load effect must not restart for that.
  const callbacksRef = useRef({ onLoaded, onFailed, onProgress });
  useEffect(() => {
    callbacksRef.current = { onLoaded, onFailed, onProgress };
  }, [onLoaded, onFailed, onProgress]);

  useEffect(() => {
    let cancelled = false;
    let loaded: GLTF | null = null;
    const tinted = tintedRef.current;
    const loader = new GLTFLoader();
    loader.setMeshoptDecoder(MeshoptDecoder);

    loader.load(
      modelUrl,
      (result) => {
        loaded = result;
        if (cancelled) {
          disposeModel(result, []).catch(ignore);
          return;
        }
        result.scene.traverse((object) => {
          // The label texture prints third-party company names; the prototype hides it.
          if (isMesh(object) && object.name.includes('label')) object.visible = false;
        });
        // Fit: centre on the origin, 1 unit tall.
        const box = new Box3().setFromObject(result.scene);
        const size = box.getSize(new Vector3());
        const centre = box.getCenter(new Vector3());
        const scale = size.y > 0 ? 1 / size.y : 1;
        result.scene.scale.setScalar(scale);
        result.scene.position.copy(centre.multiplyScalar(-scale));
        setGltf(result);
      },
      (event) => {
        if (!cancelled) callbacksRef.current.onProgress(event.loaded, event.lengthComputable ? event.total : null);
      },
      () => {
        if (!cancelled) callbacksRef.current.onFailed();
      },
    );

    return () => {
      cancelled = true;
      if (loaded !== null) disposeModel(loaded, tinted.values()).catch(ignore);
      tinted.clear();
    };
  }, [modelUrl]);

  // Swap materials. A token drops a stale async apply, so a fast A → B → A always ends on A.
  useEffect(() => {
    if (gltf === null) return;
    const token = ++applyTokenRef.current;
    const fileVariants = variantsOf(gltf);
    const meshes: Mesh[] = [];
    gltf.scene.traverse((object) => {
      if (isMesh(object)) meshes.push(object);
    });

    void Promise.all(
      meshes.map(async (mesh) => {
        const index = materialIndexForVariant(fileVariants, meshVariantsOf(mesh)?.mappings, choice.variant);
        if (index === null) return { mesh, material: null };
        const material = (await gltf.parser.getDependency('material', index)) as Material;
        return { mesh, material };
      }),
    )
      .then((resolved) => {
        if (token !== applyTokenRef.current) return;
        for (const { mesh, material } of resolved) {
          if (material === null) continue;
          if (isFabric(mesh) && choice.tint !== null && material instanceof MeshPhysicalMaterial) {
            const key = `${material.uuid}:${choice.tint}`;
            let tinted = tintedRef.current.get(key);
            if (tinted === undefined) {
              tinted = material.clone();
              tinted.map = null;
              tinted.color.set(choice.tint);
              tinted.sheenColorMap = null;
              tinted.sheenColor.set(choice.tint);
              tintedRef.current.set(key, tinted);
            }
            mesh.material = tinted;
          } else {
            mesh.material = material;
          }
        }
        invalidate();
        if (!reportedRef.current) {
          reportedRef.current = true;
          // Report after the frame that shows the applied material, so the photo hands over to a finished picture.
          requestAnimationFrame(() => {
            requestAnimationFrame(() => {
              callbacksRef.current.onLoaded();
            });
          });
        }
      })
      .catch(() => {
        callbacksRef.current.onFailed();
      });
  }, [gltf, choice, invalidate]);

  useEffect(() => {
    if (groupRef.current !== null) groupRef.current.rotation.y = rotation;
    invalidate();
  }, [rotation, invalidate]);

  return gltf === null ? null : (
    <group ref={groupRef}>
      <primitive object={gltf.scene} />
    </group>
  );
}

/** Neutral lighting with no download; returns its own cleanup. */
function setUpEnvironment({ gl, scene }: RootState): () => void {
  gl.toneMapping = NeutralToneMapping;
  const pmrem = new PMREMGenerator(gl);
  const room = new RoomEnvironment();
  const target = pmrem.fromScene(room, 0.04);
  scene.environment = target.texture;
  const win = window as WindowWithPrototypeStats;
  win.viewer3dPrototype = { memory: () => gl.info.memory, render: () => gl.info.render };

  return () => {
    scene.environment = null;
    target.dispose();
    room.dispose();
    pmrem.dispose();
    win.viewer3dPrototype = undefined;
  };
}

export default function Viewer3DPrototypeCanvas({ reducedMotion, label, ...modelProps }: Viewer3DPrototypeCanvasProps): React.JSX.Element {
  const [rotation, setRotation] = useState(0);
  const environmentCleanupRef = useRef<(() => void) | null>(null);

  useEffect(
    () => () => {
      environmentCleanupRef.current?.();
      environmentCleanupRef.current = null;
    },
    [],
  );

  const handleKeyDown = useCallback((event: React.KeyboardEvent<HTMLDivElement>) => {
    if (event.key === 'ArrowLeft') {
      event.preventDefault();
      setRotation((value) => value - KEY_ROTATE_STEP);
    } else if (event.key === 'ArrowRight') {
      event.preventDefault();
      setRotation((value) => value + KEY_ROTATE_STEP);
    }
  }, []);

  return (
    <div
      className="focus-visible:ring-ring absolute inset-0 focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:outline-none"
      role="img"
      aria-label={label}
      tabIndex={0}
      onKeyDown={handleKeyDown}
      data-testid="viewer3d-canvas"
    >
      <Canvas
        frameloop={reducedMotion ? 'demand' : 'always'}
        dpr={[1, 2]}
        camera={{ position: [0, 0.35, 3.6], fov: 35 }}
        gl={{ antialias: true, preserveDrawingBuffer: false }}
        onCreated={(state) => {
          environmentCleanupRef.current = setUpEnvironment(state);
        }}
      >
        <Model {...modelProps} rotation={rotation} />
        <OrbitControls
          autoRotate={!reducedMotion}
          autoRotateSpeed={1.2}
          enableZoom={false}
          enablePan={false}
          minPolarAngle={Math.PI / 4}
          maxPolarAngle={Math.PI / 1.8}
        />
      </Canvas>
    </div>
  );
}
