'use strict';

const root = document.documentElement;
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
const themeButton = document.getElementById('theme-toggle');
const canvas = document.getElementById('pixel-frame');
const ctx = canvas.getContext('2d');
let frameTick = 0;

function setTheme(theme) {
  root.dataset.theme = theme;
  themeButton.setAttribute('aria-label', `Switch to ${theme === 'dark' ? 'light' : 'dark'} theme`);
  document.querySelector('meta[name="theme-color"]').content = theme === 'dark' ? '#1a1a1a' : '#f4f1ed';
  try { localStorage.setItem('beacon-theme', theme); } catch (_) {}
  drawFrame(frameTick);
}

let initialTheme = 'dark';
try { if (localStorage.getItem('beacon-theme') === 'light') initialTheme = 'light'; } catch (_) {}
setTheme(initialTheme);
themeButton.addEventListener('click', () => setTheme(root.dataset.theme === 'dark' ? 'light' : 'dark'));

function updateDate() {
  const now = new Date();
  const pad = n => String(n).padStart(2, '0');
  const value = `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
  const date = document.getElementById('current-date');
  date.textContent = value;
  date.dateTime = value;
}
updateDate();
setInterval(updateDate, 1000);
document.addEventListener('visibilitychange', updateDate);

const mascotFace = document.getElementById('mascot-face');
const mascotBody = document.getElementById('mascot-body');
const mascotFeet = document.getElementById('mascot-feet');
const footerFace = document.getElementById('footer-face');
const poses = [
  ['ʕ •ᴥ• ʔ ~', 'U * * Uc[]', '  U U', 'ʕ•ᴥ•ʔ'],
  ['ʕ •ᴥ• ʔ ~', 'U * * Uc[]', '  U U', 'ʕ•ᴥ•ʔ'],
  ['ʕ -ᴥ- ʔ ~', 'U * * Uc[]', '  U U', 'ʕ-ᴥ-ʔ'],
  ['ʕ •ᴥ• ʔ ~', 'U * * Uc[]', '  U U', 'ʕ•ᴥ•ʔ'],
  ['ʕ •-ᴥ• ʔ', ' U * * U', '  U U', 'ʕ•ᴥ•ʔ'],
  ['ʕ •ᴥ-• ʔ', ' U * * U', '  U U', 'ʕ•ᴥ•ʔ'],
  ['ʕ •ᴥ• ʔ', ' U[pwn]U', '  U U', 'ʕ•ᴥ•ʔ'],
  ['ʕ •ᴥ• ʔ ~', 'U * * Uc[]', '  U U', 'ʕ•ᴥ•ʔ'],
  ['ʕ -ᴥ- ʔ Z', ' U * * U', '  U U', 'ʕ-ᴥ-ʔ']
];
const poseDurations = [1800, 900, 150, 1800, 500, 500, 1500, 1800, 650];
let poseIndex = 0;
let poseTimer;
function animateMascot() {
  const pose = poses[reducedMotion.matches ? 0 : poseIndex];
  [mascotFace.textContent, mascotBody.textContent, mascotFeet.textContent, footerFace.textContent] = pose;
  if (!reducedMotion.matches) {
    const delay = poseDurations[poseIndex];
    poseIndex = (poseIndex + 1) % poses.length;
    poseTimer = setTimeout(animateMascot, delay);
  }
}
animateMascot();

function drawFrame(tick) {
  if (!ctx) return;
  const size = 480;
  const color = getComputedStyle(root).getPropertyValue('--frame').trim();
  const step = 16;
  const count = size / step;
  ctx.clearRect(0, 0, size, size);
  ctx.fillStyle = color;
  const shift = Math.floor(tick / 2) % 8;
  for (let edge = 0; edge < 4; edge++) {
    ctx.save();
    if (edge === 1) { ctx.translate(size, 0); ctx.rotate(Math.PI / 2); }
    if (edge === 2) { ctx.translate(size, size); ctx.rotate(Math.PI); }
    if (edge === 3) { ctx.translate(0, size); ctx.rotate(-Math.PI / 2); }
    for (let i = 0; i < count; i++) {
      const phase = (i + shift + edge * 2) % 8;
      const x = i * step;
      if (phase === 2 || phase === 6) {
        ctx.fillRect(x, 8, 8, 8);
        ctx.fillRect(x + 8, 0, 8, 8);
      } else if (phase === 3) {
        for (let row = 0; row < 8; row++) {
          for (let col = 0; col < 16; col++) {
            if ((row + col + tick) % 3 === 0) ctx.fillRect(x + col, row, 1, 1);
          }
        }
      } else {
        ctx.fillRect(x, 0, step, 8);
      }
    }
    ctx.restore();
  }
  for (const [x, y] of [[0, 0], [size - 8, 0], [0, size - 8], [size - 8, size - 8]]) ctx.fillRect(x, y, 8, 8);
  canvas.classList.add('ready');
}
let frameTimer;
function startFrame() {
  clearInterval(frameTimer);
  drawFrame(frameTick);
  if (!reducedMotion.matches) frameTimer = setInterval(() => drawFrame(++frameTick), 180);
}
startFrame();
reducedMotion.addEventListener('change', () => {
  clearTimeout(poseTimer);
  poseIndex = 0;
  animateMascot();
  startFrame();
});

const tocToggle = document.getElementById('toc-toggle');
const tocList = document.getElementById('toc-list');
tocToggle.addEventListener('click', () => {
  const expanded = tocToggle.getAttribute('aria-expanded') === 'true';
  tocToggle.setAttribute('aria-expanded', String(!expanded));
  tocList.hidden = expanded;
});

const sections = Array.from(document.querySelectorAll('[data-toc]'));
const tocLinks = Array.from(document.querySelectorAll('.toc-link'));
function updateContents() {
  let active = '';
  for (const section of sections) {
    if (section.getBoundingClientRect().top < window.innerHeight * 0.62) active = section.id;
  }
  for (const link of tocLinks) {
    const current = link.hash === `#${active}`;
    link.classList.toggle('active', current);
    if (current) link.setAttribute('aria-current', 'location'); else link.removeAttribute('aria-current');
  }
}
window.addEventListener('scroll', updateContents, { passive: true });
window.addEventListener('resize', updateContents);
updateContents();

const lightbox = document.getElementById('lightbox');
document.getElementById('open-art').addEventListener('click', () => lightbox.showModal());
document.getElementById('close-art').addEventListener('click', () => lightbox.close());
lightbox.addEventListener('click', event => { if (event.target === lightbox) lightbox.close(); });
