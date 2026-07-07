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
  h1{ margin:0 0 1rem; font-size:1rem; font-weight:600 }
  ul{
    list-style:none;
    margin:0;
    padding-inline-start:0;
  }
  li{ padding-block:.25rem }
`)

const eventName = event => event
  .replace('reactive:', '')
  .replace('snapshot:', '')

const pathOf = payload => payload?.path?.join('.')

const refsOf = payload => Array.isArray(payload?.value)
  ? payload.value
    .filter(value => value?.$ref)
    .map(value => value.id)
    .join(',')
  : ''

const routeOf = record => record.to
  ? `${record.from} -> ${record.to}`
  : record.from

const visible = record =>
  record.status === 'dropped' ||
  (record.status === 'delivered' && record.event === 'reactive:delta')

const labelOf = record => [
  routeOf(record),
  eventName(record.event),
  record.status,
  record.reason,
  pathOf(record.payload),
  record.payload?.op,
  refsOf(record.payload),
]
  .filter(Boolean)
  .join(' · ')

export class DeltaLogElement extends HTMLElement {
  #cleanup = null
  #records = []

  constructor() {
    super()
    this.attachShadow({ mode: 'open' })
    this.shadowRoot.adoptedStyleSheets = [sheet]
    this.#render()
  }

  disconnectedCallback() {
    this.#cleanup?.()
  }

  set hub(hub) {
    this.#cleanup?.()
    this.#records = []
    this.#cleanup = hub?.tap(record => {
      if (!visible(record))
        return

      this.#records = [...this.#records, record]
      this.#render()
    }) ?? null
    this.#render()
  }

  get records() {
    return this.#records
  }

  #render() {
    render(html`
      <section>
        <h1>delta-log</h1>
        <ul>
          ${repeat(this.#records, (_, index) => index, record => html`
            <li>${labelOf(record)}</li>
          `)}
        </ul>
      </section>
    `, this.shadowRoot)
  }
}

customElements.define('delta-log', DeltaLogElement)
