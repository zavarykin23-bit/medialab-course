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
function cover() {
  let b=circle(1620,170,370,'#e9dff8')+circle(1650,920,490,'#eee5f8');
  b+=rect(90,76,50,50,'url(#violet)',15)+star(115,101,16,'#fff')+text(158,112,'медиалаб',38,C.ink,750)+text(90,207,'ИНТЕРАКТИВНОЕ УЧЕБНОЕ ПОСОБИЕ',20,C.purple,700,'letter-spacing="3"');
  b+=text(86,374,'Мультимедийные',88,C.ink,750)+text(86,475,'технологии',88,C.purple,750);
  b+=text(92,562,'От первого пикселя —',33,C.muted)+text(92,610,'к собственному цифровому миру.',33,C.muted);
  [['ГРАФИКА',156],['ЗВУК',124],['ВИДЕО',133],['АНИМАЦИЯ',183]].reduce((x,[label,width])=>{b+=pill(x,689,label,width); return x+width+12;},90);
  b+=rect(90,816,695,120,'#fff',25)+star(132,874,21,C.gold)+text(180,861,'Исследуй. Создавай. Понимай.',27,C.ink,700)+text(180,906,'9 тем • игровые миссии • практические открытия',20,C.muted);
  // A vector editing workspace surrounded by media tools.
  b+=rect(1014,297,778,492,'#dbceed',34)+rect(997,277,778,492,'#fff',34)+rect(997,277,778,69,'#efe7fb',34)+rect(997,320,778,26,'#efe7fb',0);
  [1036,1062,1088].forEach((x,i)=>b+=circle(x,313,7,['#c49ce2','#e6c080','#92cdbd'][i]));
  b+=text(1131,321,'Твоя медиастудия',21,C.muted,650);
  b+=panelScene(1030,370,441,264,1,false,'coverScene');
  b+=rect(1495,370,246,264,'#f7f2fc',17)+text(1517,408,'Аудиодорожка',18,C.muted,650);
  for(let i=0;i<15;i++){const h=20+Math.abs(Math.sin(i*1.7))*100; b+=rect(1518+i*14,500-h/2,8,h,i%3===0?C.mint:C.lilac,4);}
  b+=circle(1617,585,23,C.purple)+`<path d="m1611 574 17 11-17 11Z" fill="#fff"/>`;
  b+=line(1042,698,1717,698,'#e1d5ef',7);
  [1071,1247,1430,1696].forEach((x,i)=>{b+=rect(x-12,686,24,24,i===2?C.gold:C.purple,5,`transform="rotate(45 ${x} 698)"`)});
  b+=line(1430,654,1430,735,C.gold,4)+text(1040,743,'00:00',14,C.muted)+text(1665,743,'00:06',14,C.muted);
  b+=`<g transform="rotate(-10 1088 192)">${rect(978,123,240,136,'url(#violet)',26)}${text(1005,165,'ВЕКТОР',16,'#e3d6fa',700)}<path d="M1010 219Q1083 135 1165 209" fill="none" stroke="#fff" stroke-width="5"/>${[1010,1165].map(x=>rect(x-7,202,14,14,C.gold,3)).join('')}</g>`;
  b+=`<g transform="rotate(9 1660 844)">${rect(1539,784,256,155,'#fff',26)}${circle(1667,851,42,'#e7dbf7')}<path d="m1657 827 34 24-34 24Z" fill="${C.purple}"/>${text(1570,915,'ДВИЖЕНИЕ',17,C.muted,650)}</g>`;
  b+=star(1811,445,26,C.gold)+star(938,655,19,C.mint)+circle(1280,195,11,C.mint)+text(92,1018,'МУЛЬТИМЕДИЙНЫЕ ТЕХНОЛОГИИ  /  ВАРИАНТ №25',17,C.muted,600,'letter-spacing="1.5"');
  return svg('Мультимедийные технологии — заставка учебного пособия МедиаЛаб',b,1920,1080);
}
function rasterVector(zoom=4, moving=false) {
  let b=header(moving?'АНИМАЦИЯ 01 · 6 СЕКУНД':'ГРАФИКА · РАЗБИРАЕМ ОСНОВЫ','Растр и вектор','Один сюжет. Два способа хранить изображение.');
  for(const [x,title,desc,pixels,key] of [[80,'Растр','Сетка цветных пикселей',true,'raster'],[820,'Вектор','Геометрические контуры',false,'vector']]) {
    b+=rect(x,254,700,530,'#e4d8f2',27)+rect(x,247,700,530,'#fff',27)+text(x+34,302,title,34,C.ink,700)+text(x+34,337,desc,20,C.muted);
    b+=panelScene(x+32,363,636,282,zoom,pixels,key);
    b+=pill(x+32,668,pixels?'16 × 9 исходных пикселей':'Контуры пересчитываются',340);
    b+=text(x+34,746,pixels?'При увеличении видны ступеньки.':'Края остаются чёткими.',23,C.muted);
  }
  b+=rect(1200,116,320,86,'#eee4fb',22)+text(1226,150,'МАСШТАБ',15,C.purple,700,'letter-spacing="2"')+text(1226,185,`${zoom.toFixed(1)}×`,30,C.purple,750);
  b+=footer(moving?'Увеличение не добавляет новых деталей в растровый исходник.':'Выбор: фотографии — обычно растр; масштабируемые знаки — часто вектор.','01 / ГРАФИКА');
  return svg('Растр и вектор: сравнение при увеличении',b);
}
function keyframes(seconds=1,moving=false) {
  const x=280+520*seconds;
  let b=header(moving?'АНИМАЦИЯ 02 · 6 СЕКУНД':'АНИМАЦИЯ · РАЗБИРАЕМ ОСНОВЫ','Как рождается движение','Ключевые кадры задают состояния. Интерполяция соединяет их.');
  b+=rect(80,256,1440,303,'#fff',28)+text(120,302,'СЦЕНА',16,C.muted,700,'letter-spacing="2"')+line(150,438,1450,438,'#e3d9ee',3);
  for(let i=0;i<3;i++){
    const px=280+520*i;
    b+=line(px,352,px,485,'#e4d8ef',2,'stroke-dasharray="5 7"')+star(px,418,36,'#e5d9f2')+text(px,523,['10% · слева','50% · центр','90% · справа'][i],22,C.muted,600,'text-anchor="middle"');
  }
  if(!moving) for(let i=1;i<8;i++) b+=circle(280+i*130,418,7,'#cab5e6');
  b+=circle(x,418,60,'#fff5df')+star(x,418,39,C.gold)+star(x-6,411,11,'#ffe8b8');
  b+=rect(80,583,1440,180,'#ede4f9',25)+text(118,622,'ШКАЛА ВРЕМЕНИ',16,C.purple,700,'letter-spacing="2"')+line(280,668,1320,668,'#c5addf',5);
  for(let i=0;i<3;i++) b+=rect(280+520*i-11,657,22,22,C.purple,4,`transform="rotate(45 ${280+520*i} 668)"`)+text(280+520*i,720,`${i} с`,24,C.purple,650,'text-anchor="middle"');
  b+=line(x,637,x,692,'#db9b36',4)+circle(x,634,6,'#db9b36')+text(1450,627,`${seconds.toFixed(1)} с`,25,C.purple,750,'text-anchor="end"');
  b+=footer(moving?'Промежуточные положения вычисляются автоматически.':'При линейной интерполяции за половину времени пройдена половина пути.','02 / АНИМАЦИЯ');
  return svg('Ключевые кадры и линейная интерполяция',b);
}
async function png(name,source,width) { await sharp(Buffer.from(source)).resize({width}).png().toFile(path.join(OUT,name)); }
async function still(name,source,width) { fs.writeFileSync(path.join(OUT,name+'.svg'),source); await png(name+'.png',source,width); }
async function video(name,scene) {
  const binaryDir=path.join(ROOT,'.tools/media/imageio_ffmpeg/binaries');
  const ffmpeg=process.env.FFMPEG_PATH || path.join(binaryDir,fs.readdirSync(binaryDir).find(f=>/^ffmpeg.*\.exe$/.test(f)));
  const args=['-y','-f','rawvideo','-pixel_format','rgb24','-video_size','1280x720','-framerate','30','-i','pipe:0','-an','-c:v','libx264','-preset','medium','-crf','19','-pix_fmt','yuv420p','-movflags','+faststart',path.join(OUT,name+'.mp4')];
  const encoder=spawn(ffmpeg,args,{windowsHide:true});
  let log=''; encoder.stderr.on('data',data=>log+=data.toString());
  const completion=new Promise((resolve,reject)=>{encoder.on('error',reject);encoder.on('close',code=>code===0?resolve():reject(Error(log)));});
  // Consume failures immediately even if a pipe write fails first.
  completion.catch(()=>{});
  encoder.stdin.on('error',()=>{});
  for(let i=0;i<180;i++) {
    const data=await sharp(Buffer.from(scene(i/30))).resize(1280,720).removeAlpha().raw().toBuffer();
    if(!encoder.stdin.write(data)) await once(encoder.stdin,'drain');
  }
  encoder.stdin.end(); await completion;
  console.log('Rendered '+name+' (6 s, 30 fps, 1280×720)');
}
async function main() {
  await still('cover',cover(),1920);
  await still('raster-vector',rasterVector(),1600);
  await still('keyframes',keyframes(),1600);
  await png('raster-vector-poster.png',rasterVector(1,true),1280);
  await png('keyframes-poster.png',keyframes(0,true),1280);
  if(!process.argv.includes('--stills')) {
    await video('raster-vector-zoom', t=>{const p=Math.max(0,Math.min(1,(t-1)/3));return rasterVector(1+4*(p*p*(3-2*p)),true);});
    await video('keyframes-motion',t=>keyframes(Math.max(0,Math.min(2,t-1)),true));
  }
  console.log('Media saved in '+OUT);
}
main().catch(error=>{console.error(error);process.exitCode=1;});
