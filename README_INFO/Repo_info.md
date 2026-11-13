# notes-a11y.github.io

Browse the Markdown notes from `index.html`. The left navigation mirrors the
directory structure, and selecting a file renders it in the main content area.

The index is generated from every `.md` file in the repository:

```sh
python scripts/build_markdown_index.py
```


Run the site through a local web server (rather than opening `index.html`
directly) so the browser can fetch the index and Markdown files. GitHub Pages
serves the site normally.


other commands

```sh
node --check app.js

git --no-pager diff -- README.md index.html app.js scripts\build_markdown_index.py;

git status --short

python -m http.server 8765
```