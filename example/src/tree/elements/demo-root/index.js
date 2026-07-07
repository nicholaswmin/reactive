import { html, render } from 'lit-html'
import { repeat } from 'lit-html/directives/repeat.js'

import { Hub } from '../../bus/hub.js'
import '../demo-peer/index.js'
import '../delta-log/index.js'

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
    min-inline-size:12rem;
    border:1px solid FieldText;
    padding:0 .5rem;
    accent-color:AccentColor;
    color:FieldText;
    background:Field;
  }
  main{
    display:grid;
    grid-template-columns:repeat(auto-fit, minmax(18rem, 1fr));
    gap:1rem;
  }
  header,
  main > details{
    grid-column:1 / -1;
  }
  label{ display:grid; gap:.25rem }
  header ul{
    list-style:none;
    margin:.75rem 0 0;
    padding-inline-start:0;
  }
  header li{ margin-block:.5rem }
  header li li{ margin-inline-start:1.25rem }
  .actions{ display:flex; gap:.75rem; flex-wrap:wrap }
`)

const childDraft = () => ({ label: 'draft child', children: [] })

const MIN_SYNC_TIMEOUT_MS = 250

const cloneDraft = draft => ({
  label: draft.label,
  children: draft.children.map(cloneDraft),
})

const updateDraft = (draft, path, update) => {
  if (!path.length)
    return update(draft)

  const [index, ...rest] = path

  return {
    ...draft,
    children: draft.children.map((child, offset) => offset === index
      ? updateDraft(child, rest, update)
      : child
    ),
  }
}

export class DemoRootElement extends HTMLElement {
  #draft = { label: 'new branch', children: [] }
  #hub = new Hub()
  #knobs = { delay: 0, jitter: 0, loss: 0 }
  #peers = []
  #started = false

  constructor() {
    super()
    this.attachShadow({ mode: 'open' })
    this.shadowRoot.adoptedStyleSheets = [sheet]
  }

  connectedCallback() {
    if (this.#started)
      return

    this.#started = true
    this.#peers = [
      {
        endpoint: this.#hub.endpoint('a'),
        id: 'a',
        label: 'Peer A',
        seed: { label: 'root', children: [] },
      },
      {
        endpoint: this.#hub.endpoint('b'),
        id: 'b',
        label: 'Peer B',
      },
    ]
    this.#render()
  }

  get draft() {
    return this.#draft
  }

  get hub() {
    return this.#hub
  }

  get peers() {
    return this.#peers
  }

  async whenIdle() {
    await Promise.all(
      [...this.shadowRoot.querySelectorAll('demo-peer')]
        .map(peer => peer.whenIdle())
    )
  }

  #addDraftChild = path => {
    this.#draft = updateDraft(this.#draft, path, draft => ({
      ...draft,
      children: [...draft.children, childDraft()],
    }))
    this.#render()
  }

  #join = () => {
    const index = this.#peers.length + 1
    const id = `peer-${index}`

    this.#peers = [...this.#peers, {
      draft: cloneDraft(this.#draft),
      endpoint: this.#hub.endpoint(id),
      id,
      label: `Peer ${index}`,
    }]
    this.#render()
  }

  #knob = event => {
    this.#knobs = {
      ...this.#knobs,
      [event.target.name]: Number(event.target.value),
    }
    this.#hub.configure(this.#knobs)
    this.#render()
  }

  #draftLabel = (path, event) => {
    this.#draft = updateDraft(this.#draft, path, draft => ({
      ...draft,
      label: event.target.value,
    }))
    this.#render()
  }

  #draftNode(draft, path = []) {
    const label = path.length
      ? `Draft node ${path.join('.')}`
      : 'Draft root'
    const name = path.length
      ? `draft-label-${path.join('-')}`
      : 'draft-label'

    return html`
      <li>
        <details open>
          <summary>${draft.label || 'draft node'}</summary>
          <div class="actions">
            <label>
              ${label}
              <input
                name=${name}
                .value=${draft.label}
                @input=${event => this.#draftLabel(path, event)}>
            </label>
            <button type="button" @click=${() => this.#addDraftChild(path)}>draft child</button>
          </div>
          <ul>
            ${repeat(
              draft.children,
              (_, index) => [...path, index].join('.'),
              (child, index) => this.#draftNode(child, [...path, index])
            )}
          </ul>
        </details>
      </li>
    `
  }

  #partition = id => {
    this.#hub.partition(id, !this.#hub.partitioned(id))
    this.#render()
  }

  #syncTimeoutMs() {
    return Math.max(
      MIN_SYNC_TIMEOUT_MS,
      2 * (this.#knobs.delay + this.#knobs.jitter) + 50
    )
  }

  #render() {
    render(html`
      <main>
        <header>
          <h1>tree-view</h1>
          <ul>
            ${this.#draftNode(this.#draft)}
          </ul>
          <div class="actions">
            <button type="button" @click=${this.#join}>add +</button>
          </div>
        </header>
        <details>
          <summary>Advanced bus controls</summary>
          <div class="actions">
            <label>
              Delay
              <input
                name="delay"
                type="number"
                min="0"
                .value=${String(this.#knobs.delay)}
                @input=${this.#knob}>
            </label>
            <label>
              Jitter
              <input
                name="jitter"
                type="number"
                min="0"
                .value=${String(this.#knobs.jitter)}
                @input=${this.#knob}>
            </label>
            <label>
              Loss
              <input
                name="loss"
                type="number"
                min="0"
                max="1"
                step="0.01"
                .value=${String(this.#knobs.loss)}
                @input=${this.#knob}>
            </label>
            ${this.#peers.map(peer => html`
              <button type="button" @click=${() => this.#partition(peer.id)}>
                ${this.#hub.partitioned(peer.id) ? 'Unpartition' : 'Partition'} ${peer.label}
              </button>
            `)}
          </div>
        </details>
        ${repeat(this.#peers, peer => peer.id, peer => html`
          <demo-peer
            .label=${peer.label}
            .seed=${peer.seed}
            .draft=${peer.draft}
            .syncTimeoutMs=${this.#syncTimeoutMs()}
            .endpoint=${peer.endpoint}></demo-peer>
        `)}
        <delta-log .hub=${this.#hub}></delta-log>
      </main>
    `, this.shadowRoot)
  }
}

customElements.define('demo-root', DemoRootElement)
