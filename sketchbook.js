const book = document.querySelector('#sketchbook');
const paper = book.querySelector('#art-paper');
const pages = book.querySelector('#art-pages');
const title = book.querySelector('#art-name');
const tool = book.querySelector('#art-tool');
const width = book.querySelector('#art-width');
const color = book.querySelector('#art-color');
const status = book.querySelector('#art-status');
const undo = book.querySelector('#art-undo');
const prefix = 'wwyd.drawing.';
const drawings = new Map();
const brushes = {
  Pencil: [0.7, 0.75], Pen: [1, 1], 'Colored pencil': [1.2, 0.65],
  Marker: [2.6, 0.8], Paint: [4, 0.95],
};
let page;
let stroke;
let pointer;
let line;

function save() {
  try {
    localStorage.setItem(prefix + page.id, JSON.stringify(page));
    status.textContent = 'Saved on this device';
  } catch {
    status.textContent = 'Device storage unavailable. Download your SVG to keep a copy.';
  }
}

function drawLine(item) {
  const path = document.createElementNS(paper.namespaceURI, 'path');
  path.setAttribute('fill', 'none');
  path.setAttribute('stroke', item.color);
  path.setAttribute('stroke-width', item.width);
  path.setAttribute('stroke-opacity', item.opacity);
  path.setAttribute('stroke-linecap', 'round');
  path.setAttribute('stroke-linejoin', 'round');
  path.setAttribute('d', item.d);
  paper.append(path);
  return path;
}

function show(item) {
  page = item;
  pages.replaceChildren(...Array.from(drawings.values(), p => new Option(p.name, p.id)));
  pages.value = item.id;
  title.value = item.name;
  paper.querySelectorAll('path').forEach(path => path.remove());
  item.strokes.forEach(drawLine);
  undo.disabled = !item.strokes.length;
}

function newPage() {
  const item = { id: crypto.randomUUID(), name: 'Drawing ' + (drawings.size + 1), strokes: [] };
  drawings.set(item.id, item);
  show(item);
  save();
}

export function openSketchbook(onClose) {
  try {
    for (const key of Object.keys(localStorage)) {
      if (!key.startsWith(prefix)) continue;
      const item = JSON.parse(localStorage.getItem(key));
      if (item && Array.isArray(item.strokes) && !drawings.has(item.id)) drawings.set(item.id, item);
    }
  } catch { status.textContent = 'Some drawings could not be loaded.'; }
  const selection = page || drawings.values().next().value;
  if (selection) show(selection);
  else newPage();
  book.addEventListener('close', onClose, { once: true });
  book.showModal();
}

function point(event) {
  const p = new DOMPoint(event.clientX, event.clientY).matrixTransform(paper.getScreenCTM().inverse());
  return p.x.toFixed(1) + ' ' + p.y.toFixed(1);
}

paper.onpointerdown = event => {
  if (pointer !== undefined || event.button !== 0) return;
  pointer = event.pointerId;
  paper.setPointerCapture(pointer);
  const start = point(event);
  const [scale, opacity] = brushes[tool.value];
  stroke = { color: color.value, width: Number(width.value) * scale, opacity, d: 'M' + start + 'L' + start };
  line = drawLine(stroke);
};
paper.onpointermove = event => {
  if (event.pointerId !== pointer) return;
  stroke.d += 'L' + point(event);
  line.setAttribute('d', stroke.d);
};
function finish() {
  if (!stroke) return;
  page.strokes.push(stroke);
  pointer = stroke = line = undefined;
  undo.disabled = false;
  save();
}
paper.onlostpointercapture = finish;
paper.onpointerup = event => { if (event.pointerId === pointer) finish(); };
book.addEventListener('close', finish);
pages.onchange = () => show(drawings.get(pages.value));
title.oninput = () => {
  page.name = title.value.trim() || 'Untitled';
  pages.selectedOptions[0].text = page.name;
  save();
};
undo.onclick = () => { page.strokes.pop(); show(page); save(); };
book.querySelector('#new-page').onclick = newPage;
book.querySelector('#close-book').onclick = () => book.close();
book.querySelector('#art-export').onclick = () => {
  const svg = paper.cloneNode(true);
  svg.removeAttribute('id');
  const url = URL.createObjectURL(new Blob([new XMLSerializer().serializeToString(svg)], {type: 'image/svg+xml'}));
  const link = document.createElement('a');
  link.href = url;
  link.download = page.name + '.svg';
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
};
