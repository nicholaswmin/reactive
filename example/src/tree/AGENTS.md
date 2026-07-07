# AGENTS

This example renders replicated tree nodes with native custom elements.

It runs from `example/index.html`.
It keeps tree UI, demo transport, peer wiring, and log rendering under
`example/src/tree`.

- Each tree node is one `Reactive` record.
- Children are typed refs.
- Local edits mutate the model first.
- Remote refs may render as shells before hydration.
- Shell hydration uses `sync(id)` and preserves object identity.
- The in-page `Hub` is demo transport only.
- Partitioned edits may be discarded.

## Workflow

- Keep example code under `example/src/tree`.
- Keep reusable runtime behavior in `src/`.
- Do not add package metadata under the example.
- Do not add generated files, screenshots, or scratch output.
- Keep README-facing run instructions in `example/README.md`.

## Dependencies

> [!WARNING]
> Do not violate the parent repo's `no-dep` convention to fulfill
> dependency needs for this example.

- Prefer browser APIs and repository-local code.
- Vendor example-only libraries under `example/lib/<name>`: up to 3 packages,
  max ~10 KB each.
- Trim vendored libraries to imported files and preserve licenses.
- If a library cannot be vendored under these constraints, do not use it.

## Model Contract

- Model methods belong on the domain object.
- Managers and services for model actions are not used here.
- Initial state is passed to `super(id, data)`.
- Post-`super` defaults are not used.
- Child creation uses `this.constructor`.
- Child additions mutate `children`.
- Child removals replace `children` with a fresh array.

## Rendering Contract

- Components are native custom elements.
- Component base is `HTMLElement`.
- `LitElement` is not used.
- Rendering uses `lit-html`.
- Lists use `repeat`.
- List keys use `node.id`.
- Shadow roots are created in constructors.
- Styles are constructable sheets in element files.

## Data Flow

- Data flows down through properties.
- Local changes bubble as composed DOM events.
- Peer replication uses reactive bus messages only.
- Local mutation calls a model method, dispatches `mutation`, and schedules
  render.
- Inbound bus messages schedule render.
- Shell rows use `aria-busy="true"`.
- Shell sync dispatches a DOM `sync` event, not a bus message.
- Pending syncs are deduped, timed out, cleared, and retried later.

## Markup

- Structure uses `<ul>` and `<li>`.
- Disclosure uses native `<details>` and `<summary>`.
- Controls use native `<input>` and `<button>`.
- ARIA is used only where native semantics are insufficient.
- Redundant roles are not used.
- Positive `tabindex` is not used.
- Focus must remain visible with `:focus-visible`.
- Tap targets are at least 44px.
- Enabled interactive controls use `cursor: pointer`.
- Disabled controls must not look clickable.

## Gotchas

- Unknown inbound refs can create incomplete shells.
- A shell is not hydrated by deltas alone.
- `sync(id)` must hydrate the same object in place.
- Array structural edits must assign a fresh array.
- Demo transport behavior must not leak into `src/`.
