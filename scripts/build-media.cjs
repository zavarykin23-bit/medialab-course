/* Original vector artwork and frame-based educational motion graphics.
   Build dependencies only: sharp and imageio-ffmpeg. See assets/course-media/README.md. */
const fs = require('node:fs');
const path = require('node:path');
const { spawn } = require('node:child_process');
const { once } = require('node:events');
const sharp = require('sharp');
const ROOT = path.resolve(__dirname, '..');
const OUT = path.join(ROOT, 'assets/course-media');
fs.mkdirSync(OUT, { recursive: true });
const C = { ink: '#30224f', purple: '#7651d0', lilac: '#bca4eb', muted: '#766686', gold: '#ffc773', mint: '#71c4b0', paper: '#fbf8ff' };
const e = s => String(s).replace(/[&<>"']/g, c => ({ '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&apos;' })[c]);
const text = (x,y,s,size=24,color=C.ink,weight=400,extra='') => `<text x="${x}" y="${y}" font-family="Segoe UI, Arial, sans-serif" font-size="${size}" font-weight="${weight}" fill="${color}" ${extra}>${e(s)}</text>`;
const rect = (x,y,w,h,fill,r=24,extra='') => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${fill}" ${extra}/>`;
const line = (x1,y1,x2,y2,stroke='#e4dbf2',width=2,extra='') => `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${stroke}" stroke-width="${width}" ${extra}/>`;
const circle = (x,y,r,fill,extra='') => `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}" ${extra}/>`;
const star = (x,y,size,color=C.gold) => `<path d="M0 -1 .24 -.24 1 0 .24 .24 0 1 -.24 .24 -1 0 -.24 -.24Z" fill="${color}" transform="translate(${x} ${y}) scale(${size})"/>`;
const pill = (x,y,label,width=225) => rect(x,y,width,40,'#eee5fc',20)+text(x+20,y+27,label,17,C.purple,650);
