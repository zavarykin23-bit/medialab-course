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
function svg(title, body, w=1600, h=900) {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" role="img" aria-labelledby="title"><title id="title">${e(title)}</title><defs><linearGradient id="bg" x2="1" y2="1"><stop stop-color="#f9f5ff"/><stop offset="1" stop-color="#f4effb"/></linearGradient><linearGradient id="violet" x2="1" y2="1"><stop stop-color="#9270df"/><stop offset="1" stop-color="#5b3ea9"/></linearGradient><linearGradient id="sky" x2="0" y2="1"><stop stop-color="#c4e9ef"/><stop offset="1" stop-color="#e9e1f7"/></linearGradient></defs>${rect(0,0,w,h,'url(#bg)',0)}${body}</svg>`;
}
function header(kicker,title,subtitle) {
  return pill(80,55,kicker,370)+text(80,160,title,58,C.ink,750)+text(82,211,subtitle,25,C.muted)+text(1520,80,'МЕДИАЛАБ',19,C.purple,750,'text-anchor="end"');
}
function footer(label,number) { return line(80,824,1520,824)+text(80,862,label,19,C.muted)+text(1520,862,number,19,C.purple,700,'text-anchor="end"'); }
function landscape(pixels=false) {
  if (!pixels) return `<rect width="160" height="90" fill="#c4e9ef"/><circle cx="125" cy="22" r="11" fill="#ffc773"/><path d="M0 90 54 18 112 90Z" fill="#a78bd6"/><path d="M63 90 112 35 160 90Z" fill="#6b54ac"/><path d="m40 37 14-19 15 19-15-6Z" fill="#fcf9ff"/>`;
  let s='';
  for(let row=0;row<9;row++) for(let col=0;col<16;col++) {
    const x=col*10+5,y=row*10+5;
    let fill='#c4e9ef';
    if((x-125)**2+(y-22)**2<121) fill='#ffc773';
    if(y>=18+Math.abs(x-54)*(72/56)) fill='#a78bd6';
    if(y>=35+Math.abs(x-112)*(55/49)) fill='#6b54ac';
    if(x>=40&&x<=69&&y>=18+Math.abs(x-54)*1.3&&y<=37) fill='#fcf9ff';
    s+=rect(col*10,row*10,10.05,10.05,fill,0);
  }
  return s;
}
function panelScene(x,y,w,h,zoom,pixels,key) {
  return `<defs><clipPath id="${key}">${rect(x,y,w,h,'#fff',17)}</clipPath></defs><g clip-path="url(#${key})"><g transform="translate(${x+w/2} ${y+h/2}) scale(${w/160*zoom} ${h/90*zoom}) translate(-80 -45)">${landscape(pixels)}</g></g>`;
}
