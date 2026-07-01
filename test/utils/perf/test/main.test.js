import { test } from 'node:test'

import { installPerf } from '../index.js'

test('#perf utils', async t => {
  t.beforeEach(installPerf)

  await t.test('exposes measure on the test context', t => {
    t.assert.strictEqual(typeof t.perf.measure, 'function')
  })

  await t.test('records a median timing for each length', t => {
    const result = t.perf.measure({
      expected: 'linear',
      lengths: [1_000, 2_000],
      setup: length => Array.from({ length }, (_, index) => index),
      run: values => values.reduce((sum, value) => sum + value, 0),
    })

    t.assert.strictEqual(result.points.length, 2)
    t.assert.strictEqual(result.points[0].length, 1_000)
    t.assert.strictEqual(result.points[1].length, 2_000)
    t.assert.ok(result.points.every(point => point.median > 0))
  })

  await t.test('rejects non-increasing lengths', t => {
    t.assert.throws(() =>
      t.perf.measure({
        expected: 'linear',
        lengths: [20, 10],
        setup: length => Array.from({ length }, (_, index) => index),
        run: values => values.at(0),
      }), /increasing/)
  })

  await t.test('rejects async measured operations', t => {
    t.assert.throws(() =>
      t.perf.measure({
        expected: 'linear',
        lengths: [10, 20],
        setup: length => Array.from({ length }, (_, index) => index),
        run: async values => values.at(0),
      }), /synchronous/)
  })

  await t.test('accepts growth within tolerance', t => {
    t.assert.doesNotThrow(() =>
      t.assert.complexity({
        ratios: [{
          actualGrowth: 10,
          expectedGrowth: 10,
          from: 100,
          regression: 1,
          to: 1_000,
        }],
      }, { tolerance: 2 }))
  })

  await t.test('rejects growth outside tolerance', t => {
    t.assert.throws(() =>
      t.assert.complexity({
        ratios: [{
          actualGrowth: 100,
          expectedGrowth: 10,
          from: 100,
          regression: 10,
          to: 1_000,
        }],
      }, { tolerance: 2 }), /growth budget/)
  })
})

test('does not install assertions globally', t => {
  t.assert.strictEqual(t.assert.complexity, undefined)
})
