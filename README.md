# Kartheek Akella’s blog

[Read the blog](https://asvskartheek.github.io/blog/)

Each entry lives in its own directory. Give each directory an `index.html` and `poster.svg`. Add metadata to `posts.json` and run `python3 publish.py` to refresh the README entry list, homepage, feed and sitemap. Edit `home.template` for homepage design changes. Shared typography and layout live in `style.css`. The generator uses only the Python standard library.

Run `python3 -m http.server 8000` from the repository root to preview the text and interactions. Use a server with HTTP byte-range support to test chapter seeking. GitHub Pages serves the root of the main branch.

## Entries

<!-- entries:start -->
- [What made the Geminids?](https://asvskartheek.github.io/blog/geminids/)
- [Introducing Task, a new primitive for agents](https://asvskartheek.github.io/blog/introducing-task/)
- [Persistent reasoning and the train you almost caught](https://asvskartheek.github.io/blog/persistent-reasoning/)
<!-- entries:end -->

DM Sans and Fraunces are distributed under the SIL Open Font License. See `fonts/`.

## Interactive lesson

The persistent reasoning entry runs Python on demand using the base MicroPython WebAssembly build from [@micropython/micropython-webassembly-pyscript 1.29.0-6](https://www.npmjs.com/package/@micropython/micropython-webassembly-pyscript/v/1.29.0-6). The runtime and [license](persistent-reasoning/python/LICENSE.txt) are served locally. Each run starts a fresh worker with a 12-second timeout. Keep the default textarea in sync with `batch.py`.

The API section is a code example only. Never add a key to the repository. The SDK example must run in a separate trusted environment and may incur charges. The local simulation uses invented measurements. Check the [official guide](https://developers.openai.com/api/docs/guides/persistent-reasoning) before changing the API settings.

When changing the video, update the transcript, captions, chapter track, chapter buttons and duration together.
