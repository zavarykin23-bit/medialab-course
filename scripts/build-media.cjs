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
