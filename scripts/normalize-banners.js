// Normalise homepage carousel banners to one aspect ratio per breakpoint and
// emit web-optimised AVIF / WebP / JPG variants.
//
//   node scripts/normalize-banners.js
//
// Input : _originals_backup/banners/banner-0N-{dsk,mob}.png   (source art, any ratio)
//         That directory is gitignored, so the source PNGs are NOT in the repo.
//         They were previously tracked at public/banners/*.png — recover them with
//           git show <commit-before-this>:public/banners/banner-01-dsk.png > ...
//         or ask for the originals from the brand asset drive (BANNERS.zip).
// Output: public/banners/banner-0N-{dsk,mob}.{avif,webp,jpg}
//
// Desktop target 21:9, mobile target 9:16. If the source ratio is within
// TOLERANCE of the target we do a centred cover-crop (loses a few px). If it is
// further off we never crop: the art is centred at full size on a canvas
// filled with a blurred, darkened, scaled-up copy of itself (letterbox/pillarbox
// with a matching backdrop instead of hard bars).

import sharp from 'sharp'
import { readdirSync, mkdirSync } from 'node:fs'
import { join } from 'node:path'

const SRC = '_originals_backup/banners'
const OUT = 'public/banners'
mkdirSync(OUT, { recursive: true })

const TARGET = {
  dsk: { ratio: 21 / 9, width: 1920 },
  mob: { ratio: 9 / 16, width: 1080 },
}
const TOLERANCE = 0.10 // 10% ratio difference → crop, else letterbox
// Desktop art keeps its headroom (faces/caps sit near the top edge), so a
// near-ratio crop takes pixels from the bottom. Mobile art is centred.
const CROP_POS = { dsk: 'top', mob: 'centre' }

async function normalise(file) {
  const kind = /-dsk\.png$/.test(file) ? 'dsk' : /-mob\.png$/.test(file) ? 'mob' : null
  if (!kind) return
  const { ratio, width: W } = TARGET[kind]
  const H = Math.round(W / ratio)
  const src = sharp(join(SRC, file))
  const meta = await src.metadata()
  const srcRatio = meta.width / meta.height
  const diff = Math.abs(srcRatio - ratio) / ratio

  let out
  if (diff <= TOLERANCE) {
    out = await src.resize(W, H, { fit: 'cover', position: CROP_POS[kind] }).toBuffer()
  } else {
    // Backdrop: cover-scaled, blurred, darkened copy of the same art.
    const backdrop = await sharp(join(SRC, file))
      .resize(W, H, { fit: 'cover', position: 'centre' })
      .blur(60)
      .modulate({ brightness: 0.55, saturation: 1.1 })
      .toBuffer()
    // Foreground: full art, contain-fit, centred.
    const fg = await sharp(join(SRC, file))
      .resize(W, H, { fit: 'inside', withoutEnlargement: false })
      .toBuffer()
    const fgMeta = await sharp(fg).metadata()
    out = await sharp(backdrop)
      .composite([{ input: fg, left: Math.round((W - fgMeta.width) / 2), top: Math.round((H - fgMeta.height) / 2) }])
      .toBuffer()
  }

  const base = join(OUT, file.replace(/\.png$/, ''))
  await Promise.all([
    sharp(out).avif({ quality: 55, effort: 4 }).toFile(`${base}.avif`),
    sharp(out).webp({ quality: 82 }).toFile(`${base}.webp`),
    sharp(out).jpeg({ quality: 84, mozjpeg: true }).toFile(`${base}.jpg`),
  ])
  console.log(`${file.padEnd(20)} ${meta.width}x${meta.height} (${srcRatio.toFixed(2)}) → ${W}x${H}  ${diff <= TOLERANCE ? 'crop' : 'letterbox'}`)
}

for (const f of readdirSync(SRC).filter((f) => f.endsWith('.png'))) await normalise(f)
