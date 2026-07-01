export class Hub {
  #delay
  #endpoints = new Map()
  #jitter
  #loss
  #partitions = new Set()
  #routes = new Map()
  #taps = new Set()

  constructor({ delay = 0, jitter = 0, loss = 0 } = {}) {
    this.configure({ delay, jitter, loss })
  }

  get config() {
    return {
      delay: this.#delay,
      jitter: this.#jitter,
      loss: this.#loss,
    }
  }

  configure({ delay = this.#delay, jitter = this.#jitter, loss = this.#loss } = {}) {
    this.#delay = Number(delay)
    this.#jitter = Number(jitter)
    this.#loss = Number(loss)
  }

  endpoint(id) {
    if (!this.#endpoints.has(id))
      this.#endpoints.set(id, { id, handlers: new Map() })

    return {
      id,
      on: (event, handler) => this.#on(id, event, handler),
      send: (event, payload) => this.#send(id, event, payload),
    }
  }

  tap(handler) {
    this.#taps.add(handler)

    return () => this.#taps.delete(handler)
  }

  partition(id, value = true) {
    if (value)
      this.#partitions.add(id)
    else
      this.#partitions.delete(id)
  }

  partitioned(id) {
    return this.#partitions.has(id)
  }

  #on(id, event, handler) {
    const endpoint = this.#endpoints.get(id)

    if (!endpoint.handlers.has(event))
      endpoint.handlers.set(event, new Set())

    endpoint.handlers.get(event).add(handler)

    return () => endpoint.handlers.get(event)?.delete(handler)
  }

  #send(from, event, payload) {
    if (this.partitioned(from)) {
      this.#tap({
        from, to: null, event, payload,
        status: 'dropped', reason: 'partition'
      })
      return
    }

    for (const [to, endpoint] of this.#endpoints) {
      if (to === from)
        continue

      if (this.partitioned(to)) {
        this.#tap({
          from, to, event, payload,
          status: 'dropped', reason: 'partition'
        })
        continue
      }

      if (this.#loss && Math.random() < this.#loss) {
        this.#tap({
          from, to, event, payload,
          status: 'dropped', reason: 'loss'
        })
        continue
      }

      this.#deliver(from, to, endpoint, event, payload)
    }
  }

  #deliver(from, to, endpoint, event, payload) {
    const delay = this.#delay + (this.#jitter ? Math.random() * this.#jitter : 0)
    const key = `${from}\0${to}`
    let route = this.#routes.get(key)

    if (!route) {
      route = { busy: false, messages: [] }
      this.#routes.set(key, route)
    }

    route.messages.push({ delay, endpoint, event, from, payload, to })
    this.#drain(key, route)
  }

  #drain(key, route) {
    if (route.busy)
      return

    const message = route.messages.shift()

    if (!message) {
      this.#routes.delete(key)
      return
    }

    route.busy = true

    const deliver = () => {
      try {
        if (!this.partitioned(message.from) && !this.partitioned(message.to)) {
          this.#tap({
            from: message.from,
            to: message.to,
            event: message.event,
            payload: message.payload,
            status: 'delivered',
          })
          this.#emit(message.endpoint, message.event, message.payload)
        }
      } finally {
        route.busy = false
        this.#drain(key, route)
      }
    }

    if (message.delay)
      setTimeout(deliver, message.delay)
    else
      deliver()
  }

  #emit(endpoint, event, payload) {
    for (const handler of endpoint.handlers.get(event) ?? [])
      handler(payload)
  }

  #tap(record) {
    for (const handler of this.#taps)
      handler(record)
  }
}
