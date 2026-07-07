import { html, render } from 'lit-html'
import { repeat } from 'lit-html/directives/repeat.js'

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
    min-inline-size:10rem;
    border:1px solid FieldText;
    padding:0 .5rem;
    accent-color:AccentColor;
    color:FieldText;
    background:Field;
  }
  summary{
    display:flex;
    align-items:center;
    gap:.5rem;
  }
  .row,
  .actions{ display:flex; gap:.75rem; align-items:center }
  .shell{
    min-block-size:var(--tap-target);
    display:flex;
    align-items:center;
    color:GrayText;
  }
  ul{
    list-style:none;
    margin:0;
    padding-inline-start:1.25rem;
  }
`)

export class TreeNodeElement extends HTMLElement {
  #model = null
  #open = true
  #removable = true

  constructor() {
    super()
    this.attachShadow({ mode: 'open' })
    this.shadowRoot.adoptedStyleSheets = [sheet]
  }

  set model(model) {
    this.#model = model
    this.#render()
  }

  get model() {
    return this.#model
  }

  set removable(removable) {
    this.#removable = Boolean(removable)
    this.#render()
  }

  get removable() {
    return this.#removable
  }

  #add = event => {
    if ('button' in event && event.button !== 0)
      return

    event.preventDefault()
    event.stopPropagation()
    this.#model.addChild()
    this.#mutated()
  }

  #input = event => {
    this.#model.rename(event.target.value)
    this.#mutated()
  }

  #mutated() {
    this.dispatchEvent(new CustomEvent('mutation', {
      bubbles: true,
      composed: true,
      detail: { id: this.#model.id },
    }))
    this.#render()
  }

  #remove = event => {
    event.stopPropagation()
    this.#model.remove(event.detail.id)
    this.#mutated()
  }

  #requestRemove = event => {
    if ('button' in event && event.button !== 0)
      return

    event.preventDefault()
    event.stopPropagation()
    this.dispatchEvent(new CustomEvent('remove', {
      bubbles: true,
      composed: true,
      detail: { id: this.#model.id },
    }))
  }

  #stop = event => {
    event.stopPropagation()
  }

  #key = event => {
    if (event.key !== 'Enter' && event.key !== ' ')
      return

    this.#add(event)
  }

  #toggle = event => {
    this.#open = event.currentTarget.open
  }

  #sync() {
    queueMicrotask(() => this.dispatchEvent(new CustomEvent('sync', {
      bubbles: true,
      composed: true,
      detail: { id: this.#model.id },
    })))
  }

  #render() {
    if (!this.#model)
      return render(html``, this.shadowRoot)

    if (!Array.isArray(this.#model.children)) {
      this.#sync()
      return render(html`
        <div class="shell" aria-busy="true">syncing...</div>
      `, this.shadowRoot)
    }

    render(html`
      <details ?open=${this.#open} @toggle=${this.#toggle}>
        <summary>${this.#model.label || 'node'}</summary>
        <div class="row">
          <input
            name="node-label"
            .value=${this.#model.label ?? ''}
            @click=${this.#stop}
            @pointerdown=${this.#stop}
            @input=${this.#input}
            aria-label="Node label">
          <span class="actions">
            <button
              type="button"
              @click=${this.#add}
              @keydown=${this.#key}
              aria-label="Add child">+</button>
            ${this.#removable ? html`
              <button
                type="button"
                @click=${this.#requestRemove}
                aria-label="Remove node">remove</button>
            ` : ''}
          </span>
        </div>
        <ul>
          ${repeat(this.#model.children, node => node.id, node => html`
            <li>
              <tree-node
                .model=${node}
                .removable=${true}
                @remove=${this.#remove}></tree-node>
            </li>
          `)}
        </ul>
      </details>
    `, this.shadowRoot)
  }
}

customElements.define('tree-node', TreeNodeElement)
