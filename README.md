# From Pixel to Places — Public GitHub Edition

**Original artwork, exhibition graphics, layout, and stations preserved.**

➡️ **Start here:** [PUBLISH_ON_GITHUB.md](PUBLISH_ON_GITHUB.md) for Windows-friendly publishing instructions and visitor instructions.

## Development

```bash
npm install
npm run dev
```

The public GitHub website is automatically built using `.github/workflows/deploy-pages.yml` with `npm run build:web`. This does **not** run a language model or call ChatGPT automatically. It supports a guided copy/paste handoff to ChatGPT for each visitor, with report import back into the original interface.

The optional ChatGPT MCP app prototype remains in `mcp/`; see `README_CHATGPT_MCP.md`. It requires a separately hosted MCP server and supported ChatGPT app distribution, not GitHub Pages.
