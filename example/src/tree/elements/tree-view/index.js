import { html, render } from 'lit-html'
import { repeat } from 'lit-html/directives/repeat.js'

import '../tree-node/index.js'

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
  ul{
    list-style:none;
    margin:0;
    padding-inline-start:0;
  }
`)

export class TreeViewElement extends HTMLElement {
  #model = null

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

  #render() {
    const nodes = this.#model ? [this.#model] : []

    render(html`
      <ul>
        ${repeat(nodes, node => node.id, node => html`
          <li><tree-node .model=${node}></tree-node></li>
        `)}
      </ul>
    `, this.shadowRoot)
  }
}

customElements.define('tree-view', TreeViewElement)
