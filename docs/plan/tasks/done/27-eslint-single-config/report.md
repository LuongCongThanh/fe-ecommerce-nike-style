# Report 27

- **PR:** #156
- **Ngày merge:** 30/11/2026 (squash, CI xanh)

## Đã làm

- `eslint.config.mjs` là file ESLint cấu hình duy nhất (cùng `eslint.boundaries.mjs`/`.d.mts`, là module dữ liệu zone được test và config import, không phải config). `eslint.base.mjs` đã xoá; nội dung được nhập vào đúng thứ tự cũ, dùng `tseslint.config` và `projectService: true`.
- Mọi rule `import/*` đang bật chuyển sang `import-x/*` (`no-absolute-path`, `no-self-import`, `no-useless-path-segments`, `no-relative-packages`, `no-restricted-paths`; `no-duplicates`, `no-cycle`, `no-relative-parent-imports` đã có sẵn bên `import-x`). `import/no-cycle` không còn. `import-x/order` bỏ, `simple-import-sort` là bộ sắp import duy nhất.
- Bỏ các khối `globals` viết tay (TS, test, file config); test lấy globals từ `@vitest/eslint-plugin`.
- `eslint-plugin-vitest` 0.5.4 thay bằng `@vitest/eslint-plugin` 1.6.28 (cài `-E`), dùng bộ `recommended`.
- Gỡ `@typescript-eslint/eslint-plugin`, `@typescript-eslint/parser`, `eslint-plugin-vitest` khỏi `devDependencies`. Glob `tailwind.config.*` giữ nguyên.

## Lệch so với spec và rủi ro còn lại

1. **Giữ `eslint-plugin-import` trong `devDependencies`.** `scripts/eslint-boundaries.test.ts` import trực tiếp nó (và khẳng định id `import/no-restricted-paths`); `allow-test-changes: false` nên không sửa test. Plugin này cũng là dependency của `eslint-config-next`, nó vẫn đăng ký `import/no-anonymous-default-export` (mức `warn`), giữ nguyên như trước (đã tắt cho test và file config).
2. **Phải thêm cấu hình `import-x` mà spec không nêu, để `no-cycle` còn hiệu lực.** Trước task, `import-x/no-cycle` thực tế không làm gì với file TS: `import-x/extensions` mặc định chỉ có `.js/.mjs/.cjs`, và không có resolver cho alias `@/*`. `import/no-cycle` (76 s) mới là rule đang bắt vòng import. Đã thêm `import-x/extensions`, `import-x/external-module-folders` và `import-x/resolver-next` (`createTypeScriptImportResolver`, đã là devDependency). Vòng import cố ý (cả alias `@/` lẫn tương đối) bị `import-x/no-cycle` báo lỗi.
3. **`import-x/no-relative-parent-imports` thêm tuỳ chọn `ignore: ['^@/']`.** Khi có resolver, rule này đổi `@/x` thành đường dẫn cha và báo hàng trăm lỗi sai. Tuỳ chọn giữ hành vi cũ (chỉ bắt `../` viết tay).
4. **`vitest/no-conditional-expect` đặt `off` cho test.** `recommended` của `@vitest/eslint-plugin` 1.6.28 rộng hơn 0.5.4 và rule này báo 4 lỗi trong `auth-fixtures.test.ts` và `pagination.test.ts`. Spec cấm sửa source, nên tắt rule để bộ rule hiệu lực không đổi. Các rule mới khác của `recommended` (`no-focused-tests`, `no-standalone-expect`, `valid-expect-in-promise`, ...) chạy sạch. Cần quyết định có bật lại và sửa test hay không (task riêng).
5. Khối TS lớn vẫn đặt lại `projectService: true`: các file như `playwright.production.config.ts` khớp glob `**/*.config.*` (tắt type-check) nhưng trước đây vẫn được lint có type nhờ `project: './tsconfig.json'` ở khối sau. Cách này giữ đúng hành vi đó.
6. Mặc định `--print-config` của `globals`: giá trị `"readonly"` viết tay thành `false` (cùng nghĩa, do `eslint-config-next` cung cấp); `React` không còn là global. `no-undef` đã tắt cho TS nên không ảnh hưởng.
7. `import/extensions|resolver|parsers` trong `settings` không còn đặt ở config này (không còn rule `import/*` nào bật cần chúng); `import-x/*` thay thế.

## Test cũ đã chạm

Không có. `allow-test-changes: false`; không sửa test hay source nào.

## Kiểm tra

```
$ pnpm lint                 -> exit 0 (eslint . và lint:boundaries)
$ pnpm typecheck            -> exit 0
$ pnpm test                 -> Test Files 123 passed (123), Tests 1312 passed (1312)
$ pnpm format:check         -> exit 0
$ pnpm build                -> exit 0
$ ls eslint.*               -> eslint.boundaries.d.mts eslint.boundaries.mjs eslint.config.mjs
```

Vòng import cố ý (`src/shared/cycletmp/a.ts` <-> `b.ts` qua `@/shared/cycletmp/...`), đã tạo rồi xoá:

```
src/shared/cycletmp/a.ts
  1:1  error  Dependency cycle detected  import-x/no-cycle
src/shared/cycletmp/b.ts
  1:1  error  Dependency cycle detected  import-x/no-cycle
✖ 2 problems (2 errors, 0 warnings)
```

Thời gian xem `metric.md` (104 s -> 20,6 s; không còn `import/no-cycle`).

## Acceptance criteria: chạy tay

- [x] print-config bốn file mẫu trước/sau (diff bên dưới); mọi khác biệt thuộc danh sách trong Solution hoặc các mục 2-7 ở trên.
- [x] `TIMING=20` trước/sau trong `metric.md`; tổng thời gian giảm, không còn `import/no-cycle`.
- [x] Vòng import cố ý bị `import-x/no-cycle` báo lỗi.
- [x] `pnpm lint` xanh, không sửa file source nào.
- [~] Chỉ còn một file cấu hình ESLint (`eslint.config.mjs`); `eslint.boundaries.mjs`/`.d.mts` vẫn còn vì là dữ liệu dùng chung với test, không phải config.
- [x] `pnpm typecheck`, `pnpm test`, `pnpm format:check`, `pnpm build` xanh.

## Đề xuất cho môi trường

- Task 29 pin phần devDependency còn lại; `@vitest/eslint-plugin` đã pin `1.6.28`.
- Cân nhắc task riêng để bật lại `vitest/no-conditional-expect` và sửa 4 chỗ test.

## Diff `eslint --print-config` (trước -> sau, JSON đã sắp khoá)

Các dòng `"x": "readonly"` -> `"x": false` là globals (mục 6).

### PasswordInput.tsx

```diff
603d602
<    "React": "readonly",
932,933c931,932
<    "__dirname": "readonly",
<    "__filename": "readonly",
---
>    "__dirname": false,
>    "__filename": false,
944,945c943,944
<    "clearInterval": "readonly",
<    "clearTimeout": "readonly",
---
>    "clearInterval": false,
>    "clearTimeout": false,
950c949
<    "console": "readonly",
---
>    "console": false,
961c960
<    "document": "readonly",
---
>    "document": false,
967c966
<    "fetch": "readonly",
---
>    "fetch": false,
976c975
<    "global": "readonly",
---
>    "global": false,
984c983
<    "localStorage": "readonly",
---
>    "localStorage": false,
995c994
<    "navigator": "readonly",
---
>    "navigator": false,
1134c1133
<    "process": "readonly",
---
>    "process": false,
1160c1159
<    "sessionStorage": "readonly",
---
>    "sessionStorage": false,
1162,1163c1161,1162
<    "setInterval": "readonly",
<    "setTimeout": "readonly",
---
>    "setInterval": false,
>    "setTimeout": false,
1180c1179
<    "window": "readonly"
---
>    "window": false
1197c1196
<    "project": "./tsconfig.json",
---
>    "projectService": true,
2512a2512,2514
>   "import-x/no-absolute-path": [
>    2
>   ],
2524,2536c2526
<   "import-x/no-relative-parent-imports": [
<    2
<   ],
<   "import-x/order": [
<    2
<   ],
<   "import/default": [
<    0
<   ],
<   "import/named": [
<    0
<   ],
<   "import/no-absolute-path": [
---
>   "import-x/no-relative-packages": [
2539,2542c2529
<   "import/no-anonymous-default-export": [
<    1
<   ],
<   "import/no-cycle": [
---
>   "import-x/no-relative-parent-imports": [
2545,2548c2532,2534
<     "allowUnsafeDynamicCyclicDependency": false,
<     "disableScc": false,
<     "ignoreExternal": true,
<     "maxDepth": 3
---
>     "ignore": [
>      "^@/"
>     ]
2551,2557c2537
<   "import/no-duplicates": [
<    2
<   ],
<   "import/no-relative-packages": [
<    2
<   ],
<   "import/no-restricted-paths": [
---
>   "import-x/no-restricted-paths": [
2628c2608
<   "import/no-self-import": [
---
>   "import-x/no-self-import": [
2631,2634c2611
<   "import/no-unresolved": [
<    0
<   ],
<   "import/no-useless-path-segments": [
---
>   "import-x/no-useless-path-segments": [
2636a2614,2616
>   "import/no-anonymous-default-export": [
>    1
>   ],
3699,3701c3679
<   "import/extensions": [
<    ".js",
<    ".jsx",
---
>   "import-x/extensions": [
3705c3683,3697
<    ".cts"
---
>    ".cts",
>    ".js",
>    ".jsx",
>    ".mjs",
>    ".cjs"
>   ],
>   "import-x/external-module-folders": [
>    "node_modules",
>    "node_modules/@types"
>   ],
>   "import-x/resolver-next": [
>    {
>     "interfaceVersion": 3,
>     "name": "eslint-import-resolver-typescript"
>    }
3710d3701
<     ".tsx",
3712c3703,3705
<     ".cts"
---
>     ".cts",
>     ".tsx",
>     ".d.ts"
3726,3739d3718
<    },
<    "node": {
<     "extensions": [
<      ".js",
<      ".jsx",
<      ".ts",
<      ".tsx",
<      ".mts",
<      ".cts"
<     ]
<    },
<    "typescript": {
<     "alwaysTryTypes": true,
<     "project": "./tsconfig.json"
```

### PasswordInput.test.tsx

```diff
9c9
<    "AbortController": "readonly",
---
>    "AbortController": false,
53c53
<    "Blob": "readonly",
---
>    "Blob": false,
209c209
<    "Element": "readonly",
---
>    "Element": false,
225c225
<    "File": "readonly",
---
>    "File": false,
243c243
<    "FormData": "readonly",
---
>    "FormData": false,
311c311
<    "HTMLButtonElement": "readonly",
---
>    "HTMLButtonElement": false,
320c320
<    "HTMLDivElement": "readonly",
---
>    "HTMLDivElement": false,
322c322
<    "HTMLElement": "readonly",
---
>    "HTMLElement": false,
328c328
<    "HTMLFormElement": "readonly",
---
>    "HTMLFormElement": false,
337c337
<    "HTMLInputElement": "readonly",
---
>    "HTMLInputElement": false,
383c383
<    "Headers": "readonly",
---
>    "Headers": false,
603d602
<    "React": "readonly",
614c613
<    "Request": "readonly",
---
>    "Request": false,
618c617
<    "Response": "readonly",
---
>    "Response": false,
810c809
<    "URL": "readonly",
---
>    "URL": false,
812c811
<    "URLSearchParams": "readonly",
---
>    "URLSearchParams": false,
932,933c931,932
<    "__dirname": "readonly",
<    "__filename": "readonly",
---
>    "__dirname": false,
>    "__filename": false,
939a939
>    "assertType": true,
947a948
>    "chai": true,
949,950c950,951
<    "clearInterval": "readonly",
<    "clearTimeout": "readonly",
---
>    "clearInterval": false,
>    "clearTimeout": false,
955c956
<    "console": "readonly",
---
>    "console": false,
967c968
<    "document": "readonly",
---
>    "document": false,
970a972
>    "expectTypeOf": true,
974c976
<    "fetch": "readonly",
---
>    "fetch": false,
983c985
<    "global": "readonly",
---
>    "global": false,
992c994
<    "localStorage": "readonly",
---
>    "localStorage": false,
1003c1005
<    "navigator": "readonly",
---
>    "navigator": false,
1004a1007,1008
>    "onTestFailed": true,
>    "onTestFinished": true,
1142c1146
<    "process": "readonly",
---
>    "process": false,
1151c1155
<    "require": "readonly",
---
>    "require": false,
1168c1172
<    "sessionStorage": "readonly",
---
>    "sessionStorage": false,
1170,1171c1174,1175
<    "setInterval": "readonly",
<    "setTimeout": "readonly",
---
>    "setInterval": false,
>    "setTimeout": false,
1192c1196
<    "window": "readonly"
---
>    "window": false
1236c1240
<   "vitest:vitest@0.5.3"
---
>   "vitest:vitest@1.6.28"
2554a2559,2561
>   "import-x/no-absolute-path": [
>    2
>   ],
2566,2578c2573
<   "import-x/no-relative-parent-imports": [
<    2
<   ],
<   "import-x/order": [
<    2
<   ],
<   "import/default": [
<    0
<   ],
<   "import/named": [
<    0
<   ],
<   "import/no-absolute-path": [
---
>   "import-x/no-relative-packages": [
2581,2584c2576
<   "import/no-anonymous-default-export": [
<    0
<   ],
<   "import/no-cycle": [
---
>   "import-x/no-relative-parent-imports": [
2587,2590c2579,2581
<     "allowUnsafeDynamicCyclicDependency": false,
<     "disableScc": false,
<     "ignoreExternal": true,
<     "maxDepth": 3
---
>     "ignore": [
>      "^@/"
>     ]
2593,2599c2584
<   "import/no-duplicates": [
<    2
<   ],
<   "import/no-relative-packages": [
<    2
<   ],
<   "import/no-restricted-paths": [
---
>   "import-x/no-restricted-paths": [
2670c2655
<   "import/no-self-import": [
---
>   "import-x/no-self-import": [
2673,2676c2658
<   "import/no-unresolved": [
<    0
<   ],
<   "import/no-useless-path-segments": [
---
>   "import-x/no-useless-path-segments": [
2678a2661,2663
>   "import/no-anonymous-default-export": [
>    0
>   ],
3590c3575,3582
<    2
---
>    2,
>    {
>     "additionalTestBlockFunctions": [],
>     "assertFunctionNames": [
>      "expect",
>      "assert"
>     ]
>    }
3594a3587,3601
>   "vitest/no-conditional-expect": [
>    0,
>    {
>     "expectAssertions": false
>    }
>   ],
>   "vitest/no-disabled-tests": [
>    1
>   ],
>   "vitest/no-focused-tests": [
>    2,
>    {
>     "fixable": true
>    }
>   ],
3600a3608,3625
>   "vitest/no-interpolation-in-snapshots": [
>    2
>   ],
>   "vitest/no-mocks-import": [
>    2
>   ],
>   "vitest/no-standalone-expect": [
>    2,
>    {
>     "additionalTestBlockFunctions": []
>    }
>   ],
>   "vitest/no-unneeded-async-expect-function": [
>    2
>   ],
>   "vitest/prefer-called-exactly-once-with": [
>    2
>   ],
3607a3633,3644
>    2,
>    {
>     "alwaysAwait": false,
>     "asyncMatchers": [
>      "toReject",
>      "toResolve"
>     ],
>     "maxArgs": 1,
>     "minArgs": 1
>    }
>   ],
>   "vitest/valid-expect-in-promise": [
3611c3648,3653
<    2
---
>    2,
>    {
>     "allowArguments": false,
>     "disallowedWords": [],
>     "ignoreTypeOfDescribeName": false
>    }
3765,3767c3807
<   "import/extensions": [
<    ".js",
<    ".jsx",
---
>   "import-x/extensions": [
3771c3811,3825
<    ".cts"
---
>    ".cts",
>    ".js",
>    ".jsx",
>    ".mjs",
>    ".cjs"
>   ],
>   "import-x/external-module-folders": [
>    "node_modules",
>    "node_modules/@types"
>   ],
>   "import-x/resolver-next": [
>    {
>     "interfaceVersion": 3,
>     "name": "eslint-import-resolver-typescript"
>    }
3776d3829
<     ".tsx",
3778c3831,3833
<     ".cts"
---
>     ".cts",
>     ".tsx",
>     ".d.ts"
3792,3805d3846
<    },
<    "node": {
<     "extensions": [
<      ".js",
<      ".jsx",
<      ".ts",
<      ".tsx",
<      ".mts",
<      ".cts"
<     ]
<    },
<    "typescript": {
<     "alwaysTryTypes": true,
<     "project": "./tsconfig.json"
```

### auth-fixtures.ts

```diff
603d602
<    "React": "readonly",
932,933c931,932
<    "__dirname": "readonly",
<    "__filename": "readonly",
---
>    "__dirname": false,
>    "__filename": false,
944,945c943,944
<    "clearInterval": "readonly",
<    "clearTimeout": "readonly",
---
>    "clearInterval": false,
>    "clearTimeout": false,
950c949
<    "console": "readonly",
---
>    "console": false,
961c960
<    "document": "readonly",
---
>    "document": false,
967c966
<    "fetch": "readonly",
---
>    "fetch": false,
976c975
<    "global": "readonly",
---
>    "global": false,
984c983
<    "localStorage": "readonly",
---
>    "localStorage": false,
995c994
<    "navigator": "readonly",
---
>    "navigator": false,
1134c1133
<    "process": "readonly",
---
>    "process": false,
1160c1159
<    "sessionStorage": "readonly",
---
>    "sessionStorage": false,
1162,1163c1161,1162
<    "setInterval": "readonly",
<    "setTimeout": "readonly",
---
>    "setInterval": false,
>    "setTimeout": false,
1180c1179
<    "window": "readonly"
---
>    "window": false
1197c1196
<    "project": "./tsconfig.json",
---
>    "projectService": true,
2512a2512,2514
>   "import-x/no-absolute-path": [
>    2
>   ],
2523,2535c2525
<   "import-x/no-relative-parent-imports": [
<    0
<   ],
<   "import-x/order": [
<    0
<   ],
<   "import/default": [
<    0
<   ],
<   "import/named": [
<    0
<   ],
<   "import/no-absolute-path": [
---
>   "import-x/no-relative-packages": [
2538,2541c2528
<   "import/no-anonymous-default-export": [
<    1
<   ],
<   "import/no-cycle": [
---
>   "import-x/no-relative-parent-imports": [
2544,2545c2531,2533
<     "ignoreExternal": true,
<     "maxDepth": 3
---
>     "ignore": [
>      "^@/"
>     ]
2548,2554c2536
<   "import/no-duplicates": [
<    2
<   ],
<   "import/no-relative-packages": [
<    2
<   ],
<   "import/no-restricted-paths": [
---
>   "import-x/no-restricted-paths": [
2625c2607
<   "import/no-self-import": [
---
>   "import-x/no-self-import": [
2628,2631c2610
<   "import/no-unresolved": [
<    0
<   ],
<   "import/no-useless-path-segments": [
---
>   "import-x/no-useless-path-segments": [
2633a2613,2615
>   "import/no-anonymous-default-export": [
>    1
>   ],
3696,3698c3678
<   "import/extensions": [
<    ".js",
<    ".jsx",
---
>   "import-x/extensions": [
3702c3682,3696
<    ".cts"
---
>    ".cts",
>    ".js",
>    ".jsx",
>    ".mjs",
>    ".cjs"
>   ],
>   "import-x/external-module-folders": [
>    "node_modules",
>    "node_modules/@types"
>   ],
>   "import-x/resolver-next": [
>    {
>     "interfaceVersion": 3,
>     "name": "eslint-import-resolver-typescript"
>    }
3707d3700
<     ".tsx",
3709c3702,3704
<     ".cts"
---
>     ".cts",
>     ".tsx",
>     ".d.ts"
3723,3736d3717
<    },
<    "node": {
<     "extensions": [
<      ".js",
<      ".jsx",
<      ".ts",
<      ".tsx",
<      ".mts",
<      ".cts"
<     ]
<    },
<    "typescript": {
<     "alwaysTryTypes": true,
<     "project": "./tsconfig.json"
```

### next.config.ts

```diff
603d602
<    "React": "readonly",
932,933c931,932
<    "__dirname": "readonly",
<    "__filename": "readonly",
---
>    "__dirname": false,
>    "__filename": false,
944,945c943,944
<    "clearInterval": "readonly",
<    "clearTimeout": "readonly",
---
>    "clearInterval": false,
>    "clearTimeout": false,
950c949
<    "console": "readonly",
---
>    "console": false,
961c960
<    "document": "readonly",
---
>    "document": false,
964c963
<    "exports": "readonly",
---
>    "exports": true,
967c966
<    "fetch": "readonly",
---
>    "fetch": false,
976c975
<    "global": "readonly",
---
>    "global": false,
984c983
<    "localStorage": "readonly",
---
>    "localStorage": false,
990c989
<    "module": "readonly",
---
>    "module": false,
995c994
<    "navigator": "readonly",
---
>    "navigator": false,
1134c1133
<    "process": "readonly",
---
>    "process": false,
1143c1142
<    "require": "readonly",
---
>    "require": false,
1160c1159
<    "sessionStorage": "readonly",
---
>    "sessionStorage": false,
1162,1163c1161,1162
<    "setInterval": "readonly",
<    "setTimeout": "readonly",
---
>    "setInterval": false,
>    "setTimeout": false,
1180c1179
<    "window": "readonly"
---
>    "window": false
2541a2541,2543
>   "import-x/no-absolute-path": [
>    2
>   ],
2543c2545
<    2,
---
>    0,
2545d2546
<     "allowUnsafeDynamicCyclicDependency": false,
2553,2565c2554
<   "import-x/no-relative-parent-imports": [
<    2
<   ],
<   "import-x/order": [
<    2
<   ],
<   "import/default": [
<    0
<   ],
<   "import/named": [
<    0
<   ],
<   "import/no-absolute-path": [
---
>   "import-x/no-relative-packages": [
2568,2575c2557,2558
<   "import/no-anonymous-default-export": [
<    0
<   ],
<   "import/no-commonjs": [
<    0
<   ],
<   "import/no-cycle": [
<    0,
---
>   "import-x/no-relative-parent-imports": [
>    2,
2577,2578c2560,2562
<     "ignoreExternal": true,
<     "maxDepth": 3
---
>     "ignore": [
>      "^@/"
>     ]
2581,2587c2565
<   "import/no-duplicates": [
<    2
<   ],
<   "import/no-relative-packages": [
<    2
<   ],
<   "import/no-restricted-paths": [
---
>   "import-x/no-restricted-paths": [
2658c2636
<   "import/no-self-import": [
---
>   "import-x/no-self-import": [
2661,2664c2639
<   "import/no-unresolved": [
<    0
<   ],
<   "import/no-useless-path-segments": [
---
>   "import-x/no-useless-path-segments": [
2666a2642,2644
>   "import/no-anonymous-default-export": [
>    0
>   ],
3729,3731c3707
<   "import/extensions": [
<    ".js",
<    ".jsx",
---
>   "import-x/extensions": [
3735c3711,3725
<    ".cts"
---
>    ".cts",
>    ".js",
>    ".jsx",
>    ".mjs",
>    ".cjs"
>   ],
>   "import-x/external-module-folders": [
>    "node_modules",
>    "node_modules/@types"
>   ],
>   "import-x/resolver-next": [
>    {
>     "interfaceVersion": 3,
>     "name": "eslint-import-resolver-typescript"
>    }
3740d3729
<     ".tsx",
3742c3731,3733
<     ".cts"
---
>     ".cts",
>     ".tsx",
>     ".d.ts"
3756,3769d3746
<    },
<    "node": {
<     "extensions": [
<      ".js",
<      ".jsx",
<      ".ts",
<      ".tsx",
<      ".mts",
<      ".cts"
<     ]
<    },
<    "typescript": {
<     "alwaysTryTypes": true,
<     "project": "./tsconfig.json"
```
