// Grava a retrospectiva de um cliente (play.html em modo render) e gera completo + 3 cortes + versão leve.
import { chromium } from 'playwright';
import { spawn, execFileSync } from 'node:child_process';
import path from 'node:path';
const [dir, key] = process.argv.slice(2);
const FPS = 30, out = path.resolve('out');
const ORB = '.orb{filter:none!important;-webkit-mask-image:radial-gradient(closest-side,#000 55%,rgba(0,0,0,.55) 82%,rgba(0,0,0,.12) 95%,transparent 100%);mask-image:radial-gradient(closest-side,#000 55%,rgba(0,0,0,.55) 82%,rgba(0,0,0,.12) 95%,transparent 100%)}';
const b = await chromium.launch(); const pg = await b.newPage({ viewport: { width: 1080, height: 1920 } });
await pg.goto('file://' + path.resolve(dir, 'play.html') + '?render'); await pg.waitForTimeout(1500);
await pg.addStyleTag({ content: ORB });
const sc = await pg.evaluate('SCENES');
const full = `${out}/Retrospectiva_Musa_2026_${key}_completo.mp4`;
const ff = spawn('ffmpeg', ['-loglevel','error','-y','-f','image2pipe','-framerate',String(FPS),'-c:v','mjpeg','-i','-','-c:v','libx264','-preset','veryfast','-crf','23','-maxrate','8M','-bufsize','16M','-pix_fmt','yuv420p','-movflags','+faststart',full], { stdio: ['pipe','inherit','inherit'] });
let f = 0; const marks = {};
for (let i = 0; i < sc.length; i++) {
  if (i > 0) await pg.evaluate(`goTo(${i})`);
  marks[sc[i].name] = f / FPS;
  const n = Math.round(sc[i].dur * FPS);
  for (let k = 0; k < n; k++) {
    await pg.evaluate(`renderAt(${f / FPS})`);
    const buf = await pg.screenshot({ type: 'jpeg', quality: 90 });
    if (!ff.stdin.write(buf)) await new Promise(r => ff.stdin.once('drain', r));
    f++;
  }
  console.log(key, i, sc[i].name, (f / FPS).toFixed(1));
}
ff.stdin.end(); await new Promise(r => ff.on('close', r)); await b.close();
const T = f / FPS, tc = marks['Conquistas do ano'], ts = marks['Revelação do perfil'];
const cut = (a, z, name) => execFileSync('ffmpeg', ['-loglevel','error','-y','-ss',String(a),'-to',String(z),'-i',full,'-c:v','libx264','-preset','veryfast','-crf','23','-maxrate','8M','-bufsize','16M','-pix_fmt','yuv420p','-movflags','+faststart',`${out}/Retrospectiva_Musa_2026_${key}_${name}.mp4`]);
if (tc != null) { cut(0, tc, 'quantidades'); cut(tc, ts, 'conquistas'); } else cut(0, ts, 'quantidades');  // sem conquistas: sem esse corte
cut(ts, T, 'perfil');
execFileSync('ffmpeg', ['-loglevel','error','-y','-i',full,'-vf','scale=720:1280','-c:v','libx264','-preset','veryfast','-crf','27','-pix_fmt','yuv420p','-movflags','+faststart',`${out}/${key}_web.mp4`]);
console.log('done', key, T.toFixed(1));
