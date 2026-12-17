// node sheet.js out.jpg cols tileW a.jpg b.jpg ...
const sharp = require('sharp');
(async () => {
  const [out, cols, tw, ...files] = process.argv.slice(2);
  const metas = await Promise.all(files.map((f) => sharp(f).metadata()));
  const th = Math.round(+tw * metas[0].height / metas[0].width);
  const tiles = await Promise.all(files.map((f) => sharp(f).resize(+tw, th).toBuffer()));
  const rows = Math.ceil(files.length / cols);
  await sharp({ create: { width: cols * tw, height: rows * th, channels: 3, background: '#333' } })
    .composite(tiles.map((t, k) => ({ input: t, left: (k % cols) * tw, top: Math.floor(k / cols) * th })))
    .jpeg({ quality: 70 }).toFile(out);
})();
