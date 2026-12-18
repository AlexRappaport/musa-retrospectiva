// Sobe versões "para compartilhar" (mais leves) de cada vídeo no Vercel Blob.
// Uso: node share.mjs <pasta-com-mp4> ; precisa de BLOB_READ_WRITE_TOKEN no ambiente.
import { put } from '@vercel/blob';
import { readFileSync, readdirSync, writeFileSync } from 'node:fs';
const dir = process.argv[2]; const urls = {};
for (const f of readdirSync(dir).filter(f => f.endsWith('.mp4'))) {
  const r = await put(`share/${f}`, readFileSync(`${dir}/${f}`), { access: 'public', contentType: 'video/mp4', addRandomSuffix: false, allowOverwrite: true });
  urls[f] = r.url; console.log(f, r.url);
}
writeFileSync('share-urls.json', JSON.stringify(urls, null, 1));
