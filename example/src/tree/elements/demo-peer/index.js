import { html, render } from 'lit-html'

import { ROOT_ID, TreeNodeModel } from '../../model/node.js'
import '../tree-view/index.js'

const EVENTS = [
  'reactive:delta',
  'reactive:snapshot:request',
  'reactive:snapshot:response',
]
const DEFAULT_SYNC_TIMEOUT_MS = 250

const sheet = new CSSStyleSheet()

sheet.replaceSync(`
  :host{
    --tap-target:44px;
    display:block;
    color-scheme:light dark;
    font:1rem system-ui;
    color:CanvasText;
  }
  button,input,summary{
    box-sizing:border-box;
    min-block-size:var(--tap-target);
    border-radius:4px;
  }
  button{
    min-inline-size:var(--tap-target);
    border:1px solid ButtonBorder;
    color:ButtonText;
    background:ButtonFace;
  }
  button:not(:disabled),summary{ cursor:pointer }
  button:not(:disabled):hover,summary:hover{
    background:color-mix(in srgb, CanvasText 6%, transparent);
  }
  button:focus-visible,
  input:focus-visible,
  summary:focus-visible{
    outline:2px solid Highlight;
    outline-offset:2px;
  }
  button:disabled{ cursor:not-allowed }
  input{
    accent-color:AccentColor;
    color:FieldText;
    background:Field;
  }
  section{
    display:grid;
    gap:1rem;
  }
  h1{ margin:0; font-size:1rem; font-weight:600 }
`)

export class Peer {
  Node = class Node extends TreeNodeModel {}

  constructor(endpoint, { syncTimeoutMs = DEFAULT_SYNC_TIMEOUT_MS } = {}) {
    this.Node.syncTimeoutMs = syncTimeoutMs
    this.Node.use(endpoint)
  }
}

const timeout = ms => new Promise((_, reject) =>
  setTimeout(() => reject(new Error(`Exceeded ${ms} ms timeout`)), ms)
)

const sleep = ms => new Promise(resolve => setTimeout(resolve, ms))

export class DemoPeerElement extends HTMLElement {
  #cleanups = []
  #draft = null
  #endpoint = null
  #label = 'Peer'
  #pending = new Map()
  #peer = null
  #queued = false
  #ready = Promise.resolve()
  #rendering = null
  #root = null
  #seed
  #stopped = false
  #syncTimeoutMs = DEFAULT_SYNC_TIMEOUT_MS

  constructor() {
    super()
    this.attachShadow({ mode: 'open' })
    this.shadowRoot.adoptedStyleSheets = [sheet]
    this.addEventListener('mutation', this.#mutation)
    this.addEventListener('sync', this.#sync)
  }

  connectedCallback() {
    this.#stopped = false
  }

  disconnectedCallback() {
    this.#stopped = true

    for (const cleanup of this.#cleanups)
      cleanup()

    this.#cleanups = []
  }

  set draft(draft) {
    this.#draft = draft
  }

  set endpoint(endpoint) {
    this.#endpoint = endpoint
    this.#connect()
  }

  set label(label) {
    this.#label = label
    this.#schedule()
  }

  set seed(seed) {
    this.#seed = seed
  }

  get Node() {
    return this.#peer?.Node
  }

  get root() {
    return this.#root
  }

  set syncTimeoutMs(syncTimeoutMs) {
    this.#syncTimeoutMs = Number(syncTimeoutMs)

    if (this.#peer)
      this.#peer.Node.syncTimeoutMs = this.#syncTimeoutMs
  }

  get syncTimeoutMs() {
    return this.#syncTimeoutMs
  }

  async whenIdle() {
    await this.#ready
    await this.#rendering
    await Promise.allSettled(this.#pending.values())
    await this.#rendering
  }

  #connect() {
    if (!this.#endpoint || this.#peer)
      return

    this.#peer = new Peer(this.#endpoint, {
      syncTimeoutMs: this.syncTimeoutMs,
    })

    for (const event of EVENTS)
      this.#cleanups.push(this.#endpoint.on(event, () => this.#schedule()))

    this.#ready = this.#start()
  }

  async #start() {
    if (this.#seed !== undefined)
      this.#root = new this.#peer.Node(ROOT_ID, this.#seed)
    else
      this.#root = await this.#syncRoot()

    if (!this.#root)
      return

    if (this.#draft)
      this.#root.append(this.#fromDraft(this.#draft))

    this.#schedule()
  }

  async #syncRoot() {
    while (!this.#stopped) {
      const root = await this.#peer.Node.sync(ROOT_ID).catch(() => null)

      if (root)
        return root

      this.#schedule()
      await sleep(this.syncTimeoutMs)
    }

    return null
  }

  #fromDraft(draft) {
    const children = draft.children
      .map(child => this.#fromDraft(child))

    return new this.#peer.Node(crypto.randomUUID(), {
      label: draft.label,
      children,
    })
  }

  #mutation = event => {
    event.stopPropagation()
    this.#schedule()
  }

  #schedule() {
    if (this.#rendering) {
      this.#queued = true
      return this.#rendering
    }

    this.#rendering = Promise.resolve()
      .then(() => this.#render())
      .finally(() => {
        this.#rendering = null

        if (this.#queued) {
          this.#queued = false
          this.#schedule()
        }
      })

    return this.#rendering
  }

  #sync = event => {
    event.stopPropagation()

    const { id } = event.detail

    if (this.#pending.has(id))
      return

    const pending = Promise.race([
      this.#peer.Node.sync(id),
      timeout(this.syncTimeoutMs),
    ])
      .catch(() => null)
      .finally(() => {
        this.#pending.delete(id)
        this.#schedule()
      })

    this.#pending.set(id, pending)
  }

  #render() {
    render(html`
      <section>
        <h1>${this.#label}</h1>
        ${this.#root
          ? html`<tree-view .model=${this.#root}></tree-view>`
          : html`<p aria-busy="true">joining...</p>`}
      </section>
    `, this.shadowRoot)
  }
}

customElements.define('demo-peer', DemoPeerElement)
