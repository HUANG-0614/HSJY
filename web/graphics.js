// 《幻兽纪元》网页版 —— 程序化图形：宠物立绘 / 场景插画 / 战斗特效
// 不依赖任何图片文件，全部用 SVG 现场绘制，离线可用。

const PET_COLORS = {
  '火': ['#fb7185', '#7f1d1d', '#fed7aa'],
  '水': ['#60a5fa', '#1e3a8a', '#bfdbfe'],
  '草': ['#4ade80', '#14532d', '#d9f99d'],
  '电': ['#facc15', '#854d0e', '#fef08a'],
  '龙': ['#a78bfa', '#4c1d95', '#ddd6fe'],
  '鬼': ['#c084fc', '#3b0764', '#e9d5ff'],
  '超': ['#f472b6', '#831843', '#fbcfe8'],
  '毒': ['#a3e635', '#3f6212', '#ecfccb'],
  '地': ['#fbbf24', '#78350f', '#fde68a'],
  '冰': ['#67e8f9', '#164e63', '#cffafe'],
  '恶': ['#94a3b8', '#1e293b', '#e2e8f0'],
  '虫': ['#34d399', '#064e3b', '#a7f3d0'],
  '岩': ['#d6d3d1', '#44403c', '#f5f5f4'],
  '钢': ['#cbd5e1', '#334155', '#f1f5f9'],
  '飞': ['#7dd3fc', '#1e40af', '#e0f2fe'],
  '斗': ['#f87171', '#7f1d1d', '#fecaca'],
  '妖': ['#f9a8d4', '#9d174d', '#fce7f3'],
  '普': ['#e2e8f0', '#475569', '#f8fafc'],
  '光': ['#fde68a', '#b45309', '#fef3c7'],
  '究极异兽': ['#f0abfc', '#701a75', '#fae8ff'],
  '暗兽': ['#64748b', '#0f172a', '#cbd5e1']
};

function hashStr(s) {
  let h = 2166136261;
  for (const ch of String(s || '')) { h ^= ch.charCodeAt(0); h = Math.imul(h, 16777619); }
  return Math.abs(h >>> 0);
}

function petColors(type) { return PET_COLORS[type] || PET_COLORS['普']; }

// 每只宠物按名字哈希得到不同的体型、耳型、花纹和尾巴
function petArt(pet, size) {
  const name = pet && (pet.evoName || pet.name) || '?';
  const type = (pet && pet.type) || '普';
  const [main, dark, light] = petColors(type);
  const h = hashStr(name);
  const rx = 27 + h % 8;
  const ry = 29 + (h >> 3) % 8;
  const ear = (h >> 6) % 4;
  const pattern = (h >> 9) % 4;
  const tail = (h >> 12) % 3;
  const eye = (h >> 15) % 3;
  const gid = 'pg' + (h % 100000);
  const s = size || 96;
  let ears = '';
  if (ear === 0) ears = '<path d="M36 52 L28 24 L50 42 Z" fill="' + main + '" stroke="' + dark + '" stroke-width="2"/><path d="M84 52 L92 24 L70 42 Z" fill="' + main + '" stroke="' + dark + '" stroke-width="2"/>';
  else if (ear === 1) ears = '<circle cx="32" cy="42" r="12" fill="' + main + '" stroke="' + dark + '" stroke-width="2"/><circle cx="88" cy="42" r="12" fill="' + main + '" stroke="' + dark + '" stroke-width="2"/>';
  else if (ear === 2) ears = '<path d="M40 44 L34 16 L48 38 Z" fill="' + light + '" stroke="' + dark + '" stroke-width="2"/><path d="M80 44 L86 16 L72 38 Z" fill="' + light + '" stroke="' + dark + '" stroke-width="2"/>';
  else ears = '<path d="M35 46 Q22 36 30 26 Q42 30 46 42 Z" fill="' + dark + '"/><path d="M85 46 Q98 36 90 26 Q78 30 74 42 Z" fill="' + dark + '"/>';
  let tails = '';
  if (tail === 0) tails = '<path d="M88 86 Q110 84 106 62 Q104 52 96 56" fill="none" stroke="' + main + '" stroke-width="9" stroke-linecap="round"/>';
  else if (tail === 1) tails = '<path d="M88 88 Q112 78 104 58" fill="none" stroke="' + dark + '" stroke-width="7" stroke-linecap="round"/><circle cx="104" cy="55" r="7" fill="' + light + '"/>';
  else tails = '<path d="M86 88 Q104 90 108 74 Q110 64 102 62" fill="none" stroke="' + main + '" stroke-width="6" stroke-linecap="round"/>';
  let marks = '';
  if (pattern === 0) marks = '<circle cx="44" cy="76" r="5" fill="' + light + '" opacity=".8"/><circle cx="72" cy="84" r="4" fill="' + light + '" opacity=".8"/><circle cx="80" cy="68" r="3" fill="' + light + '" opacity=".8"/>';
  else if (pattern === 1) marks = '<path d="M40 62 Q48 70 42 78" fill="none" stroke="' + light + '" stroke-width="4" stroke-linecap="round" opacity=".85"/><path d="M78 62 Q70 70 76 78" fill="none" stroke="' + light + '" stroke-width="4" stroke-linecap="round" opacity=".85"/>';
  else if (pattern === 2) marks = '<path d="M60 58 l4 8 9 1 -6 6 2 9 -9 -4 -8 4 2 -9 -6 -6 9 -1 Z" fill="' + light + '" opacity=".8"/>';
  else marks = '<ellipse cx="60" cy="88" rx="18" ry="9" fill="' + light + '" opacity=".65"/>';
  let eyes = '';
  if (eye === 0) eyes = '<circle cx="49" cy="63" r="6" fill="#0b1020"/><circle cx="71" cy="63" r="6" fill="#0b1020"/><circle cx="47" cy="61" r="2" fill="#fff"/><circle cx="69" cy="61" r="2" fill="#fff"/>';
  else if (eye === 1) eyes = '<ellipse cx="49" cy="63" rx="5" ry="7" fill="#0b1020"/><ellipse cx="71" cy="63" rx="5" ry="7" fill="#0b1020"/><circle cx="47" cy="60" r="2" fill="#fff"/><circle cx="69" cy="60" r="2" fill="#fff"/>';
  else eyes = '<path d="M43 62 q6 -7 12 0" fill="none" stroke="#0b1020" stroke-width="3" stroke-linecap="round"/><path d="M65 62 q6 -7 12 0" fill="none" stroke="#0b1020" stroke-width="3" stroke-linecap="round"/>';
  const boss = pet && pet.isBoss ? '<path d="M30 34 l-4 -14 12 8 M90 34 l4 -14 -12 8" fill="#fbbf24" opacity=".9"/>' : '';
  return '<svg class="pet-art" viewBox="0 0 120 120" width="' + s + '" height="' + s + '" xmlns="http://www.w3.org/2000/svg" aria-label="' + esc(name) + '">' +
    '<defs><radialGradient id="' + gid + '" cx="38%" cy="28%"><stop offset="0%" stop-color="' + light + '"/><stop offset="55%" stop-color="' + main + '"/><stop offset="100%" stop-color="' + dark + '"/></radialGradient></defs>' +
    '<ellipse cx="60" cy="109" rx="30" ry="5" fill="rgba(0,0,0,.3)"/>' + tails + ears +
    '<ellipse cx="60" cy="70" rx="' + rx + '" ry="' + ry + '" fill="url(#' + gid + ')" stroke="' + dark + '" stroke-width="2"/>' +
    '<ellipse cx="60" cy="84" rx="' + (rx - 10) + '" ry="' + (ry - 14) + '" fill="' + light + '" opacity=".35"/>' + marks + eyes +
    '<path d="M54 76 q6 6 12 0" fill="none" stroke="' + dark + '" stroke-width="2" stroke-linecap="round"/>' +
    '<ellipse cx="45" cy="55" rx="8" ry="4" fill="#fff" opacity=".22" transform="rotate(-25 45 55)"/>' + boss +
    '</svg>';
}

function petIcon(pet, size) {
  return '<span class="pet-icon" style="width:' + (size || 44) + 'px;height:' + (size || 44) + 'px">' + petArt(pet, size || 44) + '</span>';
}

// 按地点名称选场景元素（无需外部图片）
function sceneArt(name, variant) {
  const n = String(name || '');
  let sky1 = '#1e3a8a', sky2 = '#0f172a', ground = '#14532d', kind = 'forest';
  if (/火|熔|岩|火山/.test(n)) { sky1 = '#7f1d1d'; sky2 = '#1c1917'; ground = '#431407'; kind = 'fire'; }
  else if (/冰|雪|寒|霜/.test(n)) { sky1 = '#155e75'; sky2 = '#0f172a'; ground = '#e2f3f7'; kind = 'ice'; }
  else if (/海|湖|河|水|湾/.test(n)) { sky1 = '#1d4ed8'; sky2 = '#0c4a6e'; ground = '#0e7490'; kind = 'water'; }
  else if (/电|工厂|发电/.test(n)) { sky1 = '#4c1d95'; sky2 = '#1e1b4b'; ground = '#312e81'; kind = 'electric'; }
  else if (/龙|天空|风|塔|山顶|高山/.test(n)) { sky1 = '#6d28d9'; sky2 = '#172554'; ground = '#3730a3'; kind = 'sky'; }
  else if (/鬼|宅|老宅|树下|暗|黑街|地下/.test(n)) { sky1 = '#3b0764'; sky2 = '#0f172a'; ground = '#1e1b4b'; kind = 'dark'; }
  else if (/花|花园|花海|草/.test(n)) { sky1 = '#0e7490'; sky2 = '#134e4a'; ground = '#166534'; kind = 'flower'; }
  else if (/空间|领域|异|神|试炼/.test(n)) { sky1 = '#701a75'; sky2 = '#020617'; ground = '#4c1d95'; kind = 'cosmic'; }
  else if (/武|拳|街|道场/.test(n)) { sky1 = '#9a3412'; sky2 = '#292524'; ground = '#78350f'; kind = 'town'; }
  const h = hashStr(n + (variant || ''));
  const gid = 'sg' + (h % 100000);
  let deco = '';
  if (kind === 'fire') deco = '<path d="M100 170 L170 80 L240 170 Z" fill="#450a0a"/><path d="M560 170 L640 60 L720 170 Z" fill="#450a0a"/><path d="M628 96 q16 20 8 34 q22 -8 16 -30 q-8 12 -12 6 Z" fill="#fb923c" opacity=".8"/>';
  else if (kind === 'ice') deco = '<path d="M80 170 L150 70 L220 170 Z" fill="#cffafe" opacity=".55"/><path d="M540 170 L620 50 L700 170 Z" fill="#cffafe" opacity=".55"/><circle cx="300" cy="50" r="4" fill="#fff" opacity=".8"/><circle cx="420" cy="90" r="3" fill="#fff" opacity=".8"/>';
  else if (kind === 'water') deco = '<path d="M0 150 q100 -30 200 0 t200 0 t200 0 t200 0 v50 H0 Z" fill="#0ea5e9" opacity=".35"/><path d="M40 150 q30 -18 60 0 M620 158 q30 -18 60 0" stroke="#bae6fd" stroke-width="3" fill="none" opacity=".6"/>';
  else if (kind === 'electric') deco = '<path d="M120 170 V70 h40 v100 M560 170 V90 h60 v80" fill="#312e81" opacity=".8"/><path d="M150 62 l-16 24 h14 l-8 24 26 -32 h-15 l10 -16 Z" fill="#fde047"/>';
  else if (kind === 'sky') deco = '<path d="M60 170 L150 60 L240 170 Z" fill="#4338ca" opacity=".6"/><path d="M540 170 L640 40 L740 170 Z" fill="#4338ca" opacity=".6"/><path d="M300 80 q40 -25 80 0" stroke="#ddd6fe" stroke-width="6" fill="none" opacity=".6"/>';
  else if (kind === 'dark') deco = '<path d="M80 170 V90 l50 -35 50 35 v80 Z" fill="#1e1b4b"/><path d="M560 170 V80 l60 -30 60 30 v90 Z" fill="#1e1b4b"/><circle cx="115" cy="115" r="6" fill="#fbbf24" opacity=".7"/><circle cx="625" cy="110" r="6" fill="#fbbf24" opacity=".7"/>';
  else if (kind === 'flower') deco = '<circle cx="120" cy="100" r="6" fill="#f9a8d4"/><circle cx="190" cy="130" r="5" fill="#fde68a"/><circle cx="650" cy="110" r="6" fill="#f9a8d4"/><circle cx="710" cy="140" r="5" fill="#fde68a"/><path d="M0 170 q80 -40 160 0 t160 0 t160 0 t160 0 t160 0" fill="#14532d" opacity=".7"/>';
  else if (kind === 'cosmic') deco = '<circle cx="400" cy="85" r="42" fill="#f0abfc" opacity=".35"/><circle cx="120" cy="60" r="3" fill="#fff"/><circle cx="260" cy="40" r="2" fill="#fff"/><circle cx="560" cy="55" r="3" fill="#fff"/><circle cx="700" cy="35" r="2" fill="#fff"/>';
  else if (kind === 'town') deco = '<path d="M90 170 V100 h70 v70 M570 170 V90 h80 v80" fill="#451a03" opacity=".8"/><path d="M85 100 h80 l-40 -30 Z" fill="#7c2d12"/>';
  else deco = '<path d="M70 170 l35 -90 35 90 Z M180 170 l40 -70 40 70 Z M560 170 l40 -80 40 80 Z M670 170 l35 -95 35 95 Z" fill="#064e3b" opacity=".85"/><circle cx="400" cy="58" r="26" fill="#fde68a" opacity=".7"/>';
  return '<svg class="scene-art" viewBox="0 0 800 200" preserveAspectRatio="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">' +
    '<defs><linearGradient id="' + gid + '" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="' + sky1 + '"/><stop offset="100%" stop-color="' + sky2 + '"/></linearGradient></defs>' +
    '<rect width="800" height="200" fill="url(#' + gid + ')"/>' + deco +
    '<path d="M0 168 q200 -22 400 0 t400 0 v32 H0 Z" fill="' + ground + '"/></svg>';
}

// ---------- 战斗特效 ----------
function fxReady() { return typeof document !== 'undefined' && document.body && document.createElement; }

// 有 DOM 时延迟执行以播放动画；无 DOM（如测试环境）立即执行
function afterFx(fn, ms) {
  if (fxReady()) setTimeout(fn, ms || 500);
  else fn();
}

function fxFloat(text, kind, sel) {
  if (!fxReady()) return;
  const target = document.querySelector(sel || '.battle-stage');
  if (!target) return;
  const r = target.getBoundingClientRect();
  const d = document.createElement('div');
  d.className = 'fx-float ' + (kind || '');
  d.textContent = text;
  d.style.left = (r.left + r.width / 2) + 'px';
  d.style.top = (r.top + r.height / 3) + 'px';
  document.body.appendChild(d);
  setTimeout(() => { if (d.parentNode) d.parentNode.removeChild(d); }, 1100);
}

function fxAnim(sel, cls, ms) {
  if (!fxReady()) return;
  const el = document.querySelector(sel);
  if (!el) return;
  el.classList.remove(cls);
  void el.offsetWidth;
  el.classList.add(cls);
  setTimeout(() => el.classList.remove(cls), ms || 500);
}

function fxFlash(color) {
  if (!fxReady()) return;
  const d = document.createElement('div');
  d.className = 'fx-flash';
  d.style.background = color || 'radial-gradient(circle, rgba(255,255,255,.85), transparent 70%)';
  document.body.appendChild(d);
  setTimeout(() => { if (d.parentNode) d.parentNode.removeChild(d); }, 420);
}

function fxCapture(sel) {
  fxAnim(sel, 'fx-capturing', 1100);
  fxFlash('radial-gradient(circle, rgba(251,191,36,.5), transparent 70%)');
}

function showStoryModal(title, text, onClose) {
  if (!fxReady()) { if (onClose) onClose(); return; }
  const mask = document.createElement('div');
  mask.className = 'ad-mask';
  const box = document.createElement('div');
  box.className = 'story-box';
  const h = document.createElement('div');
  h.className = 'story-title';
  h.textContent = title || '剧情';
  const body = document.createElement('div');
  body.className = 'story-text';
  String(text || '').split('\n').forEach(line => {
    const p = document.createElement('p');
    p.textContent = line;
    body.appendChild(p);
  });
  const btn = document.createElement('button');
  btn.className = 'btn btn-primary';
  btn.textContent = '继续冒险 →';
  btn.onclick = () => { if (mask.parentNode) mask.parentNode.removeChild(mask); if (onClose) onClose(); };
  box.appendChild(h); box.appendChild(body); box.appendChild(btn);
  mask.appendChild(box);
  document.body.appendChild(mask);
  Sfx.play('page');
}
