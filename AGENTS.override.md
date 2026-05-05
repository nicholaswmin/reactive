# AGENTS Override

Temporary task overlay.
Read and obey `AGENTS.md` before changing code; this file only captures the
current performance-test task.

## Task

Add robust, simple, high-signal performance tests using Node's performance APIs.

The tests should measure behavior that matters for this library, stay easy to
interpret, and avoid fragile noise. Do not sketch the implementation yet.

## Design

TBD

## TODO

- [ ] Empty for now.

## APIs

# Performance API Inventory

Scratch inventory from the latest official Node.js docs checked on
2026-05-05: Node.js v25.9.0.

Sources:

- [`node:perf_hooks`](https://nodejs.org/api/perf_hooks.html)
- [`node:process`](https://nodejs.org/api/process.html)
- [`node:test`](https://nodejs.org/api/test.html)

## `node:perf_hooks`

Module exports:

- `performance`
- `PerformanceEntry`
- `PerformanceMark`
- `PerformanceMeasure`
- `PerformanceNodeEntry`
- `PerformanceNodeTiming`
- `PerformanceResourceTiming`
- `PerformanceObserver`
- `PerformanceObserverEntryList`
- `Histogram`
- `IntervalHistogram`
- `RecordableHistogram`
- `createHistogram([options])`
- `eventLoopUtilization([utilization1[, utilization2]])`
- `monitorEventLoopDelay([options])`
- `timerify(fn[, options])`

`performance` properties:

- `performance.nodeTiming`
- `performance.timeOrigin`

`performance` methods:

- `performance.clearMarks([name])`
- `performance.clearMeasures([name])`
- `performance.clearResourceTimings([name])`
- `performance.eventLoopUtilization([utilization1[, utilization2]])`
- `performance.getEntries()`
- `performance.getEntriesByName(name[, type])`
- `performance.getEntriesByType(type)`
- `performance.mark(name[, options])`
- `performance.markResourceTiming(timingInfo, requestedUrl, initiatorType, global, cacheMode, bodyInfo, responseStatus[, deliveryType])`
- `performance.measure(name[, startMarkOrOptions[, endMark]])`
- `performance.now()`
- `performance.setResourceTimingBufferSize(maxSize)`
- `performance.timerify(fn[, options])`
- `performance.toJSON()`

`performance` events:

- `'resourcetimingbufferfull'`

`PerformanceEntry` properties:

- `duration`
- `entryType`
- `name`
- `startTime`

`PerformanceMark` properties:

- `detail`

`PerformanceMeasure` properties:

- `detail`

`PerformanceNodeEntry` properties:

- `detail`
- `flags`
- `kind`

`PerformanceNodeEntry` detail groups:

- Garbage collection: `'gc'`
- HTTP: `'http'`
- HTTP/2: `'http2'`
- Timerified function: `'function'`
- Net: `'net'`
- DNS: `'dns'`

`PerformanceNodeTiming` properties:

- `bootstrapComplete`
- `environment`
- `idleTime`
- `loopExit`
- `loopStart`
- `nodeStart`
- `uvMetricsInfo`
- `v8Start`

`PerformanceResourceTiming` properties:

- `connectEnd`
- `connectStart`
- `decodedBodySize`
- `domainLookupEnd`
- `domainLookupStart`
- `encodedBodySize`
- `fetchStart`
- `redirectEnd`
- `redirectStart`
- `requestStart`
- `responseEnd`
- `responseStatus`
- `responseStart`
- `transferSize`

`PerformanceResourceTiming` methods:

- `performanceResourceTiming.toJSON()`

`PerformanceObserver` properties:

- `PerformanceObserver.supportedEntryTypes`

`PerformanceObserver` methods:

- `performanceObserver.disconnect()`
- `performanceObserver.observe(options)`
- `performanceObserver.takeRecords()`

`PerformanceObserverEntryList` methods:

- `performanceObserverEntryList.getEntries()`
- `performanceObserverEntryList.getEntriesByName(name[, type])`
- `performanceObserverEntryList.getEntriesByType(type)`

`Histogram` properties:

- `count`
- `countBigInt`
- `exceeds`
- `exceedsBigInt`
- `max`
- `maxBigInt`
- `mean`
- `min`
- `minBigInt`
- `percentiles`
- `percentilesBigInt`
- `stddev`

`Histogram` methods:

- `histogram.percentile(percentile)`
- `histogram.percentileBigInt(percentile)`
- `histogram.reset()`

`IntervalHistogram` methods:

- `histogram.disable()`
- `histogram.enable()`
- `histogram[Symbol.dispose]()`

`RecordableHistogram` methods:

- `histogram.add(other)`
- `histogram.record(val)`
- `histogram.recordDelta()`

## `node:process`

Interesting benchmark-related methods:

- `process.hrtime.bigint()`
  returns high-resolution real time in nanoseconds as a `bigint`.
- `process.cpuUsage([previousValue])`
  returns process user and system CPU-time deltas in microseconds.
- `process.threadCpuUsage([previousValue])`
  returns current worker-thread user and system CPU-time deltas in
  microseconds.
- `process.memoryUsage()`
  returns process memory fields in bytes; useful at benchmark boundaries.
- `process.memoryUsage.rss()`
  returns RSS in bytes and is faster than collecting full memory usage.
- `process.resourceUsage()`
  returns coarse process resource counters, including CPU time, max RSS,
  page faults, filesystem reads and writes, and context switches.
- `process.availableMemory()`
  returns free memory still available to the process in bytes.
- `process.constrainedMemory()`
  returns process-available memory imposed by OS constraints, or `0` when no
  constraint is known.
- `process.getActiveResourcesInfo()`
  returns active resource types keeping the event loop alive; useful for
  detecting leaked async resources after benchmark runs.

## `node:test`

Module exports and top-level functions:

- `test([name][, options][, fn])`
- `test.skip([name][, options][, fn])`
- `test.todo([name][, options][, fn])`
- `test.only([name][, options][, fn])`
- `suite([name][, options][, fn])`
- `suite.skip([name][, options][, fn])`
- `suite.todo([name][, options][, fn])`
- `suite.only([name][, options][, fn])`
- `describe([name][, options][, fn])`
- `describe.skip([name][, options][, fn])`
- `describe.todo([name][, options][, fn])`
- `describe.only([name][, options][, fn])`
- `it([name][, options][, fn])`
- `it.skip([name][, options][, fn])`
- `it.todo([name][, options][, fn])`
- `it.only([name][, options][, fn])`
- `before([fn][, options])`
- `after([fn][, options])`
- `beforeEach([fn][, options])`
- `afterEach([fn][, options])`
- `run([options])`
- `mock`

Classes:

- `MockFunctionContext`
- `MockModuleContext`
- `MockPropertyContext`
- `MockTracker`
- `MockTimers`
- `TestsStream`
- `TestContext`
- `SuiteContext`

`MockFunctionContext` properties:

- `ctx.calls`

`MockFunctionContext` methods:

- `ctx.callCount()`
- `ctx.mockImplementation(implementation)`
- `ctx.mockImplementationOnce(implementation[, onCall])`
- `ctx.resetCalls()`
- `ctx.restore()`

`MockModuleContext` methods:

- `ctx.restore()`

`MockPropertyContext` properties:

- `ctx.accesses`

`MockPropertyContext` methods:

- `ctx.accessCount()`
- `ctx.mockImplementation(value)`
- `ctx.mockImplementationOnce(value[, onAccess])`
- `ctx.resetAccesses()`
- `ctx.restore()`

`MockTracker` properties:

- `mock.timers`

`MockTracker` methods:

- `mock.fn([original[, implementation]][, options])`
- `mock.getter(object, methodName[, implementation][, options])`
- `mock.method(object, methodName[, implementation][, options])`
- `mock.module(specifier[, options])`
- `mock.property(object, propertyName[, value])`
- `mock.reset()`
- `mock.restoreAll()`
- `mock.setter(object, methodName[, implementation][, options])`

`MockTimers` methods:

- `timers.enable([enableOptions])`
- `timers.reset()`
- `timers[Symbol.dispose]()`
- `timers.tick([milliseconds])`
- `timers.runAll()`
- `timers.setTime(milliseconds)`

`TestsStream` events:

- `'test:coverage'`
- `'test:complete'`
- `'test:dequeue'`
- `'test:diagnostic'`
- `'test:enqueue'`
- `'test:fail'`
- `'test:interrupted'`
- `'test:pass'`
- `'test:plan'`
- `'test:start'`
- `'test:stderr'`
- `'test:stdout'`
- `'test:summary'`
- `'test:watch:drained'`
- `'test:watch:restarted'`

`TestContext` properties:

- `context.assert`
- `context.filePath`
- `context.fullName`
- `context.name`
- `context.passed`
- `context.error`
- `context.attempt`
- `context.workerId`
- `context.signal`
- `context.mock`

`TestContext` methods:

- `context.before([fn][, options])`
- `context.beforeEach([fn][, options])`
- `context.after([fn][, options])`
- `context.afterEach([fn][, options])`
- `context.diagnostic(message)`
- `context.plan(count[, options])`
- `context.runOnly(shouldRunOnlyTests)`
- `context.skip([message])`
- `context.todo([message])`
- `context.test([name][, options][, fn])`
- `context.waitFor(condition[, options])`

`context.assert` snapshot methods:

- `context.assert.snapshot(value[, options])`
- `context.assert.fileSnapshot(value, path[, options])`

`SuiteContext` properties:

- `context.filePath`
- `context.fullName`
- `context.name`
- `context.signal`

`node:test` assertion module:

- `assert.register(name, fn)`

`node:test` snapshot module:

- `snapshot.setDefaultSnapshotSerializers(serializers)`
- `snapshot.setResolveSnapshotPath(fn)`

Snapshot-related CLI flag:

- `--test-update-snapshots`
