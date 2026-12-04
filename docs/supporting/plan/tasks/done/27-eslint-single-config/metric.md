# Metric 27

## Thời gian lint (`TIMING=20 pnpm exec eslint .`, máy cục bộ, cache ấm)

|                     |             Trước |           Sau |
| ------------------- | ----------------: | ------------: |
| Tổng (wall)         |           1:44.23 |       20.56 s |
| CPU user            |          126.45 s |       31.52 s |
| `import/no-cycle`   | 76 398 ms (82,8%) |     không còn |
| `import-x/no-cycle` |     405 ms (0,4%) | 990 ms (8,9%) |

Sau khi sửa, `import-x/no-cycle` đi vào cả file TS (trước đó không đi vào vì thiếu `import-x/extensions`), nên nó chậm hơn con số 405 ms cũ nhưng vẫn rẻ hơn `import/no-cycle` gần 80 lần.

## Đầu ra thô: trước

```
Rule                                    | Time (ms) | Relative
:---------------------------------------|----------:|--------:
import/no-cycle                         | 76398.347 |    82.8%
@typescript-eslint/no-deprecated        |  3936.064 |     4.3%
react-hooks/static-components           |  3217.330 |     3.5%
@typescript-eslint/no-unsafe-assignment |   967.333 |     1.0%
sonarjs/no-dead-store                   |   913.389 |     1.0%
@typescript-eslint/no-misused-promises  |   509.946 |     0.6%
import-x/no-cycle                       |   405.036 |     0.4%
@typescript-eslint/naming-convention    |   320.342 |     0.3%
import/no-duplicates                    |   285.678 |     0.3%
boundaries/dependencies                 |   272.979 |     0.3%
react-hooks/rules-of-hooks              |   242.400 |     0.3%
react/display-name                      |   226.106 |     0.2%
import-x/no-relative-parent-imports     |   225.796 |     0.2%
tailwindcss/no-contradicting-classname  |   216.567 |     0.2%
@typescript-eslint/no-unsafe-return     |   189.936 |     0.2%
react/no-direct-mutation-state          |   181.239 |     0.2%
import-x/order                          |   155.398 |     0.2%
import-x/no-duplicates                  |   129.026 |     0.1%
react/no-unstable-nested-components     |   124.319 |     0.1%
@typescript-eslint/no-floating-promises |   120.073 |     0.1%
TIMING=20 pnpm exec eslint .  126.45s user 10.05s system 130% cpu 1:44.23 total
```

## Đầu ra thô: sau

```
Rule                                       | Time (ms) | Relative
:------------------------------------------|----------:|--------:
@typescript-eslint/no-deprecated           |  2695.182 |    24.3%
react-hooks/static-components              |  2244.977 |    20.3%
import-x/no-cycle                          |   990.486 |     8.9%
@typescript-eslint/no-unsafe-assignment    |   639.421 |     5.8%
sonarjs/no-dead-store                      |   499.297 |     4.5%
@typescript-eslint/no-misused-promises     |   342.256 |     3.1%
@typescript-eslint/naming-convention       |   234.399 |     2.1%
boundaries/dependencies                    |   223.768 |     2.0%
import-x/no-restricted-paths               |   222.902 |     2.0%
react-hooks/rules-of-hooks                 |   171.953 |     1.6%
tailwindcss/no-contradicting-classname     |   171.913 |     1.6%
react/display-name                         |   137.727 |     1.2%
@typescript-eslint/no-unsafe-return        |   128.807 |     1.2%
react/no-direct-mutation-state             |   126.031 |     1.1%
import-x/no-relative-packages              |   103.991 |     0.9%
tailwindcss/no-unnecessary-arbitrary-value |    90.743 |     0.8%
@typescript-eslint/no-floating-promises    |    88.909 |     0.8%
react/no-unstable-nested-components        |    75.668 |     0.7%
@typescript-eslint/unbound-method          |    60.081 |     0.5%
@typescript-eslint/no-unsafe-argument      |    57.970 |     0.5%
TIMING=20 pnpm exec eslint .  31.52s user 2.70s system 166% cpu 20.564 total
```
