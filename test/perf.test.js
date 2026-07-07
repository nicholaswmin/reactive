import { test } from 'node:test'

import { createContext } from './utils/context/index.js'
import { installPerf } from './utils/perf/index.js'

test('#perf', async t => {
  t.beforeEach(t => {
    installPerf(t)
    t.ctx = createContext()
  })

  await t.test('identified list item edit grows linearly', t => {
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
  })
})
