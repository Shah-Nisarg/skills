const fs = require('node:fs');
const { parseArgs } = require('node:util');
const { chromium } = require('playwright-core');
const { build } = require('esbuild');

function awsIcons() {
  const logos = require('@iconify-json/logos/icons.json');
  const icons = {};
  for (const [key, icon] of Object.entries(logos.icons)) {
    if (!key.startsWith('aws-') || key.endsWith('-mono')) continue;
    const w = icon.width || logos.width, h = icon.height || logos.height;
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">${icon.body}</svg>`;
    icons[key.slice(4).replaceAll('-', '')] = 'data:image/svg+xml;base64,' + Buffer.from(svg).toString('base64');
  }
  return icons;
}

// Runs inside the isolated page. Keep Excalidraw's bindings and original IDs.
async function render({ source, icons }) {
  const { elements: shapes, files = {} } = await window.parseMermaidToExcalidraw(source);
  if (!shapes.length || shapes.every(s => s.type === 'image')) {
    throw Error('No editable elements. Try Mermaid flowchart or sequenceDiagram.');
  }
  const elements = window.convertToExcalidrawElements(shapes, { regenerateIds: false });
  const added = [], skipped = [];
  for (const box of elements.filter(e => e.type === 'rectangle')) {
    const label = elements.find(e => e.type === 'text' && e.containerId === box.id);
    if (!label || !icons) continue;
    const name = label.text.toLowerCase().replace(/^(amazon|aws)\s+/, '').replace(/[\s-]/g, '');
    if (!Object.hasOwn(icons, name)) continue;
    const size = 32;
    // Try each corner, keeping badges away from text, nearby shapes and arrowheads.
    const corners = [[0,0],[1,0],[0,1],[1,1]];
    const position = corners.map(([i,j]) => ({
      x: box.x + i * box.width - size/2, y: box.y + j * box.height - size/2,
    })).find(({x,y}) => !elements.some(e => {
      if (e === box) return false;
      if (e.points) return e.points.some(([dx,dy]) =>
        Math.abs(e.x + dx - x - size/2) < 22 && Math.abs(e.y + dy - y - size/2) < 22);
      return e.x < x + size && e.y < y + size && e.x + e.width > x && e.y + e.height > y;
    }));
    if (!position) { skipped.push(name); continue; }
    const fileId = 'aws-' + name;
    files[fileId] = { id: fileId, dataURL: icons[name], mimeType: 'image/svg+xml', created: Date.now() };
    const [image] = window.convertToExcalidrawElements([{
      type: 'image', fileId, ...position, width: size, height: size, status: 'saved', scale: [1,1],
    }]);
    const groups = [crypto.randomUUID(), ...box.groupIds];
    box.groupIds = label.groupIds = image.groupIds = groups;
    elements.push(image);
    added.push(name);
  }
  const appState = { viewBackgroundColor: '#ffffff' };
  const canvas = await window.exportToCanvas({ elements, files, appState: { ...appState, exportBackground: true }, exportPadding: 24 });
  const png = canvas.toDataURL('image/png');
  if (!png.startsWith('data:image/png;base64,')) throw Error('Preview too large. Split the diagram.');
  return { scene: { type: 'excalidraw', version: 2, source: 'https://excalidraw.com', elements, files, appState },
    png: png.split(',')[1], added, skipped };
}

async function main() {
  const { values, positionals } = parseArgs({ allowPositionals: true, options: {
    aws: { type: 'boolean' }, force: { type: 'boolean' },
  }});
  if (positionals.length !== 1 || !/\.(mmd|mermaid)$/i.test(positionals[0])) {
    throw Error('Usage: node render.cjs input.mmd [--aws] [--force]');
  }
  const input = positionals[0], base = input.slice(0, input.lastIndexOf('.'));
  const outputs = [base + '.excalidraw', base + '.png'];
  if (!values.force && outputs.some(file => fs.existsSync(file))) {
    throw Error('Output already exists. Choose another source name or use --force to replace both outputs.');
  }
  const source = fs.readFileSync(input, 'utf8');
  const bundle = await build({
    stdin: { resolveDir: __dirname, contents: `
      import {parseMermaidToExcalidraw} from '@excalidraw/mermaid-to-excalidraw';
      import {convertToExcalidrawElements,exportToCanvas} from '@excalidraw/excalidraw';
      Object.assign(window,{parseMermaidToExcalidraw,convertToExcalidrawElements,exportToCanvas});
    ` },
    write: false, bundle: true, minify: true,
    define: { 'process.env.NODE_ENV': '"production"', 'import.meta.env': '{}' },
  });
  const browser = await chromium.launch(process.env.CHROME_PATH ?
    { executablePath: process.env.CHROME_PATH } : { channel: 'chrome' });
  try {
    const page = await browser.newPage({ serviceWorkers: 'block' });
    // Provide a secure origin for browser APIs without opening a server.
    await page.route('**/*', route => route.request().url() === 'https://diagram.invalid/' ?
      route.fulfill({ contentType: 'text/html', body: '<!doctype html><body></body>' }) : route.abort());
    await page.goto('https://diagram.invalid/');
    await page.addScriptTag({ content: bundle.outputFiles[0].text });
    const { scene, png, added, skipped } = await page.evaluate(render, {
      source, icons: values.aws ? awsIcons() : null,
    });
    const flag = values.force ? 'w' : 'wx';
    fs.writeFileSync(outputs[0], JSON.stringify(scene, null, 2), { flag });
    fs.writeFileSync(outputs[1], Buffer.from(png, 'base64'), { flag });
    console.log(outputs.join('\n'), '\nElements:', scene.elements.length, 'AWS icons:', added.join(', ') || 'none');
    if (skipped.length) console.warn('No clear corner for:', skipped.join(', '));
  } finally {
    await browser.close();
  }
}
main().catch(error => { console.error(error.message); process.exitCode = 1; });
