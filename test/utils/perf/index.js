import { AssertionError } from 'node:assert'
import { performance } from 'node:perf_hooks'

const MAX_BATCH = 100_000
const SAMPLES = 7
const TARGET_MS = 8
const WARMUPS = 3

const curves = {
  constant: () => 1,
  linear: length => length,
  nlogn: length => length * Math.max(1, Math.log2(length)),
  quadratic: length => length * length,
}

const median = values =>
  values.toSorted((a, b) => a - b).at(Math.floor(values.length / 2))

const round = value =>
  Number.isFinite(value) ? Number(value.toFixed(3)) : value

const isLength = value =>
  Number.isInteger(value) && value > 0

const isIncreasing = (length, index, lengths) =>
  index === 0 || length > lengths[index - 1]

const isPromiseLike = value =>
  value != null && typeof value.then === 'function'

const assertSync = (value, label) => {
  if (isPromiseLike(value))
    throw new Error(`Perf ${label} must be synchronous`)

  return value
}

const time = (state, run, iterations) => {
  const start = performance.now()

  // Batches assume the operation does not grow or shrink the measured input.
  for (let index = 0; index < iterations; index++)
    assertSync(run(state), 'run')

  return performance.now() - start
}

const warm = (length, setup, run) => {
  const state = assertSync(setup(length), 'setup')

  for (let index = 0; index < WARMUPS; index++)
    assertSync(run(state), 'run')
}

const calibrate = (length, setup, run) => {
  let iterations = 1

  while (iterations <= MAX_BATCH) {
    const state = assertSync(setup(length), 'setup')
    const duration = time(state, run, iterations)

    if (duration >= TARGET_MS)
      return iterations

    if (iterations === MAX_BATCH)
      throw new Error(
        `Perf run too fast to measure at ${MAX_BATCH} iterations`
      )

    iterations = Math.min(iterations * 2, MAX_BATCH)
  }
}

const measurePoint = ({ length, setup, run }) => {
  warm(length, setup, run)

  const iterations = calibrate(length, setup, run)
  const samples = Array.from({ length: SAMPLES }, () => {
    const state = assertSync(setup(length), 'setup')
    const duration = time(state, run, iterations)

    return duration / iterations
  })

  return {
    iterations,
    length,
    median: median(samples),
    samples,
  }
}

const budget = (ratio, tolerance) =>
  `${ratio.from}->${ratio.to} grew ${round(ratio.actualGrowth)}x; ` +
  `expected <= ${round(ratio.expectedGrowth * tolerance)}x`

const measure = ({ expected, lengths, setup, run }) => {
  const curve = curves[expected]

  if (!curve)
    throw new Error(`Unknown complexity: ${expected}`)

  if (!Array.isArray(lengths) || lengths.length < 2)
    throw new Error('Measure requires at least two lengths')

  if (!lengths.every(isLength) || !lengths.every(isIncreasing))
    throw new Error('Measure requires increasing positive integer lengths')

  const points = lengths.map(length => measurePoint({ length, setup, run }))
  const ratios = points.slice(1).map((point, index) => {
    const previous = points[index]
    const actualGrowth = point.median / previous.median
    const expectedGrowth = curve(point.length) / curve(previous.length)

    return {
      actualGrowth,
      expectedGrowth,
      from: previous.length,
      regression: actualGrowth / expectedGrowth,
      to: point.length,
    }
  })
  return {
    expected,
    lengths,
    points,
    ratios,
  }
}

const complexity = (result, { tolerance = 2 } = {}) => {
  const failures = result.ratios
    .filter(ratio => ratio.regression > tolerance)

  if (!failures.length)
    return

  throw new AssertionError({
    actual: failures,
    expected: { tolerance },
    message: 'growth budget exceeded: ' +
      failures.map(ratio => budget(ratio, tolerance)).join('; '),
    operator: 'complexity',
  })
}

const installPerf = t => {
  t.assert.complexity = complexity
  t.perf = { measure }
}

export { installPerf }
