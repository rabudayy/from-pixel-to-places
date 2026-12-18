import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { resolve, dirname } from 'node:path';

// Vite's output is relative-path JS/CSS; ChatGPT MCP app resources need an independent HTML payload.
// This inlines built assets into the original HTML without changing the React layout or SVG artwork.
const dist=resolve('dist');
let html=readFileSync(resolve(dist,'index.html'),'utf8');
let inlined=0;
html=html.replace(/<script\b([^>]*?)\bsrc="([^\"]+\.js)"([^>]*)><\/script>/g, (tag, before, src, after)=>{
  const js=readFileSync(resolve(dist,src.replace(/^\.\//,'')),'utf8').replaceAll('</script','<\\/script');
  inlined++;
  return `<script type="module">${js}</script>`;
});
html=html.replace(/<link\b([^>]*?)\bhref="([^\"]+\.css)"([^>]*)\/?\s*>/g,(tag,before,href,after)=>{
  const css=readFileSync(resolve(dist,href.replace(/^\.\//,'')),'utf8').replaceAll('</style','<\\/style');
  inlined++;
  return `<style>${css}</style>`;
});
if(inlined < 2) throw new Error('Could not inline both the JS and CSS: check dist/index.html');
mkdirSync(resolve('mcp/public'),{recursive:true});
writeFileSync(resolve('mcp/public/pixel-to-places-widget.html'),html);
console.log(`Prepared standalone ChatGPT widget (${(Buffer.byteLength(html)/1024/1024).toFixed(2)} MB) with original diagrams and styling.`);
