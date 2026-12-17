// Converts source photos into web-ready webp in ../assets/img and builds a numbered contact sheet.
const fs = require('fs');
const path = require('path');
const sharp = require('sharp');
const heicConvert = require('heic-convert');

const SRC = path.resolve(process.argv[2] || '../images');
const OUT = path.resolve(process.argv[3] || '../assets/img');
fs.mkdirSync(OUT, { recursive: true });

(async () => {
  const files = fs.readdirSync(SRC).filter(f => /\.(jpe?g|webp|heic)$/i.test(f)).sort();
  const tiles = [];
  let i = 0;
  for (const f of files) {
    i++;
    let input = fs.readFileSync(path.join(SRC, f));
    if (/\.heic$/i.test(f) && !(await sharp(input).metadata().then(()=>true,()=>false))) {
      input = Buffer.from(await heicConvert({ buffer: input, format: 'JPEG', quality: 0.92 }));
    }
    const name = `p${String(i).padStart(2, '0')}.webp`;
    const img = sharp(input).rotate();
    const meta = await img.metadata();
    await img.clone().resize({ width: 1400, withoutEnlargement: true }).webp({ quality: 80 }).toFile(path.join(OUT, name));
    console.log(name, '<-', f, `${meta.width}x${meta.height}`);
    const thumb = await sharp(input).rotate().resize(300, 375, { fit: 'cover' })
      .composite([{ input: Buffer.from(`<svg width="300" height="375"><rect x="0" y="0" width="70" height="44" fill="red"/><text x="8" y="34" font-size="32" fill="white" font-family="Arial">${i}</text></svg>`), top: 0, left: 0 }])
      .png().toBuffer();
    tiles.push(thumb);
  }
  const cols = 6, rows = Math.ceil(tiles.length / cols);
  await sharp({ create: { width: cols * 300, height: rows * 375, channels: 3, background: '#000' } })
    .composite(tiles.map((t, k) => ({ input: t, left: (k % cols) * 300, top: Math.floor(k / cols) * 375 })))
    .jpeg({ quality: 70 }).toFile(path.resolve('contact.jpg'));
})();
