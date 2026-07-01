# reactive demo

a `reactive` demo, running on [GitHub Pages][gh-pages]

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

[gh-pages]: https://nicholaswmin.github.io/reactive/example/
[mit-spdx]: https://spdx.org/licenses/MIT
[gh-authr]: https://github.com/nicholaswmin
[docs-llms]: ./src/tree/AGENTS.md
