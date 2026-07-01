# Perf

Coarse `node:test` growth checks. Use for runtime paths where input size should
not change the expected complexity class.

## Usage

```js
import { createContext } from '../utils/context/index.js'
import { installPerf } from '../utils/perf/index.js'

t.beforeEach(t => {
  installPerf(t)
  t.ctx = createContext()
})

let fixture = 0
const result = t.perf.measure({
  expected: 'linear',
  lengths: [100, 1_000],
  setup: length => ({
    index: Math.floor(length / 2),
    user: new t.ctx.User(`items-${length}-${fixture++}`, {
      items: Array.from({ length }, (_, index) => ({
        name: String(index),
      })),
    }),
  }),
  run: ({ user, index }) =>
    user.items[index].name = 'updated',
})

t.assert.complexity(result, { tolerance: 2 })
```

## Contract

- `installPerf(t)` installs `t.perf.measure(...)` and
  `t.assert.complexity(...)`.
- `expected` supports `constant`, `linear`, `nlogn`, and `quadratic`.
- `lengths` is two or more increasing positive integers.
- `setup(length)` returns fresh synchronous state.
- `run(state)` is synchronous and size-stable.
- `tolerance` is a multiplier over expected growth.

## Rules

- Keep perf tests opt-in with `node --run test:perf`.
- Do not use `t.mock` inside measured operations.
- Use this only for high-signal runtime paths.
