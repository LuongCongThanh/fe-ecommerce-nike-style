// Path-level layer rules for the Storefront (task 35, old roots removed by task 44). Symbol allowlist, module cycles and the
// exact snapshot of known violations live in scripts/check-module-boundaries.ts.

// Screen and domain code lives in the route `_lib` folders (ADR 0003); no `src/modules/<module>` is left. A new module must be
// registered here; the layer zone below already covers any folder under src/modules.
export const DOMAIN_MODULES = [];

const domainModuleRoots = ['./src/modules/**/*'];

/** App routes, layouts and providers. */
const compositionRoots = ['./src/app/**/*', './src/layouts/**/*', './src/providers/**/*'];

const foundationRoots = ['./src/shared/**/*'];

/** Zones for `import/no-restricted-paths`: `target` is the importing file, `from` the imported one. */
export const restrictedPathZones = [
  {
    target: foundationRoots,
    from: ['./src/modules/**/*', ...compositionRoots],
    message: 'Shared code cannot depend on app, layouts, providers or domain modules.',
  },
  {
    target: domainModuleRoots,
    from: compositionRoots,
    message: 'Domain modules cannot depend on app, layouts or providers; composition flows from app/layouts down to modules.',
  },
  {
    target: './src/shared/constants/**/*',
    from: ['./src/shared/components/**/*', './src/shared/hooks/**/*', './src/shared/config/**/*'],
    message: 'Shared constants must stay foundational and cannot depend on UI, hooks, or config.',
  },
  {
    target: './src/shared/types/**/*',
    from: ['./src/shared/components/**/*', './src/shared/hooks/**/*', './src/shared/config/**/*'],
    message: 'Shared types must remain dependency-light and cannot import UI, hooks, or config.',
  },
  {
    target: './src/shared/hooks/**/*',
    from: './src/shared/components/**/*',
    message: 'Hooks must not depend on shared UI components.',
  },
  {
    target: './src/shared/config/**/*',
    from: './src/shared/components/**/*',
    message: 'Shared config must not depend on shared UI components.',
  },
  {
    target: './src/shared/components/base/**/*',
    from: './src/shared/components/common/**/*',
    message: 'Base UI primitives cannot depend on higher-level shared components.',
  },
];

/**
 * `boundaries/elements` for route-group isolation and the auth guard element. Order matters: a file takes the first
 * element it matches, so the guard comes before the route-group element that would otherwise claim it as (auth).
 */
export const boundaryElements = [
  // The session (`AuthGuard`, `useAuth`, the runtime provider) lives in (auth)/_lib/guard, but the (shop) protected
  // layout, layouts and providers need it, so it is its own element that every route group may import.
  { type: 'core-guard', pattern: 'src/app/*/\\(auth\\)/_lib/guard/**' },
  {
    type: 'app-feature',
    // capture[0] = locale segment, capture[1] = route group name e.g. (shop), (auth)
    pattern: 'src/app/*/(*)/**',
    capture: ['_locale', 'group'],
  },
  { type: 'shared', pattern: 'src/shared/**' },
];

/**
 * `boundaries/files`: categories for single files, on top of their element. The profile request functions belong to
 * account (ADR 0005), but the (auth) session store loads the signed-in Customer's profile with them, so every route
 * group may import this one file.
 */
export const boundaryFiles = [{ pattern: 'src/app/*/\\(shop\\)/\\(protected\\)/account/_lib/api/profile.ts', category: 'cross-group-api' }];
