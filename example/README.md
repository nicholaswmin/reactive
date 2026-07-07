# reactive demo

a local `reactive` demo for the replicated tree example

## Run locally

Serve `reactive` root, so `index.html` can import it.

```bash
npx serve -p 8182
```

and open:

```txt
http://localhost:8182/example/
```

## Structure

```text
example/
├── README.md
├── index.html
└── src/
    └── tree/
        ├── AGENTS.md
        ├── bus/
        ├── elements/
        └── model/
```

## Contributing

Ensure you thoroughly read and follow the [AGENTS.md][docs-llms] guidelines.

## License

[MIT][mit-spdx] - [nicholaswmin][gh-authr] - 2026

[mit-spdx]: https://spdx.org/licenses/MIT
[gh-authr]: https://github.com/nicholaswmin
[docs-llms]: ./src/tree/AGENTS.md
