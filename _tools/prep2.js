// Builds named, web-sized images (full 1400w + sm 720w). Crops the bottom watermark strip where flagged.
const fs = require('fs');
const path = require('path');
const sharp = require('sharp');

const SRC = path.resolve(process.argv[2]);
const OUT = path.resolve(process.argv[3]);
fs.mkdirSync(path.join(OUT, 'sm'), { recursive: true });

const map = [
  ['1764778380_3779557453029523632', 'poseidon', 1],
  ['1771481317_3835784873932640391', 'shiva-kali', 1],
  ['1771481317_3835784894996468264', 'landscape', 1],
  ['1777638645_3887388537918882016', 'dragon', 1],
  ['1779621843_3904072423694989247', 'warrior', 1],
  ['1780315207_3909852107000571713', 'phoenix', 1],
  ['1781004270_3915669311573510114', 'cross-light', 1],
  ['1781874443_3922969051327628687', 'guitarist', 1],
  ['1786715764_3963580776968046787', 'spartan-side', 1],
  ['1786715764_3963580779945892506', 'spartan', 1],
  ['1786715764_3963580783460872434', 'muse', 1],
  ['1787056780_3966441320397901143', 'hanuman-altar', 1],
  ['1787056780_3966441322553608619', 'hanuman', 1],
  ['1789983418_3990988751357390185', 'cherub', 0],
  ['1790156894_3992447833108977351', 'durga', 1],
  ['1791830176_4006481398272480113', 'skull', 0],
  ['1791830176_4006481398356496068', 'skull-2', 0],
  ['1796914804_4049135790675253889', 'cross-arm', 0],
  ['1759911933_3738734736367049302', 'wolf', 0],
  ['1759911933_3738734736375429357', 'hannya', 0],
  ['1759911933_3738734736643894172', 'hannya-forearm', 0],
];

(async () => {
  const files = fs.readdirSync(SRC);
  for (const [key, name, crop] of map) {
    const f = files.find(x => x.includes(key));
    const buf = fs.readFileSync(path.join(SRC, f));
    const { width, height } = await sharp(buf).rotate().metadata();
    let base = sharp(buf).rotate();
    if (crop) base = base.extract({ left: 0, top: 0, width, height: Math.round(height * 0.93) });
    const cropped = await base.toBuffer();
    await sharp(cropped).resize({ width: 1400, withoutEnlargement: true }).webp({ quality: 80 }).toFile(path.join(OUT, name + '.webp'));
    await sharp(cropped).resize({ width: 720, withoutEnlargement: true }).webp({ quality: 74 }).toFile(path.join(OUT, 'sm', name + '.webp'));
    const m = await sharp(cropped).metadata();
    console.log(name, m.width + 'x' + m.height);
  }
})();
