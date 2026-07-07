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
          <li><tree-node .model=${node} .removable=${false}></tree-node></li>
        `)}
      </ul>
    `, this.shadowRoot)
  }
}

customElements.define('tree-view', TreeViewElement)
