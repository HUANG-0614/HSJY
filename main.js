const TYPE_COLORS = {
  '草': '#4ade80', '毒': '#c084fc', '火': '#fb7185', '飞': '#7dd3fc',
  '水': '#38bdf8', '虫': '#a3e635', '普': '#cbd5e1', '电': '#facc15',
  '地': '#f59e0b', '妖': '#f9a8d4', '斗': '#fb923c', '超': '#f0abfc',
  '岩': '#d6d3d1', '钢': '#94a3b8', '鬼': '#a78bfa', '冰': '#67e8f9',
  '恶': '#94a3b8', '龙': '#818cf8'
};

const TYPE_EMOJI = {
  '草': '🌿', '毒': '☠️', '火': '🔥', '飞': '🕊️', '水': '💧', '虫': '🐛',
  '普': '◾', '电': '⚡', '地': '⛰️', '妖': '✨', '斗': '🥊', '超': '🔮',
  '岩': '🪨', '钢': '⚙️', '鬼': '👻', '冰': '❄️', '恶': '🌑', '龙': '🐉'
};

const CHAPTERS = [
  { name: '第一章: 新手村', from: 1, to: 4 },
  { name: '第二章: 火山之路', from: 5, to: 8 },
  { name: '第三章: 冰封遗迹', from: 9, to: 12 },
  { name: '第四章: 暗影之城', from: 13, to: 16 },
  { name: '第五章: 天空之城', from: 17, to: 20 },
  { name: '第六章: 最终决战', from: 21, to: 22 }
];

const MISSIONS = [
  { id: 1, name: '初入世界', desc: '与导师对话，了解基本操作', loc: '新手村', target: '对话', lv: 1, exp: 30, gold: 50, item: '', boss: false },
  { id: 2, name: '第一场战斗', desc: '击败一只野生怪物，证明你的实力', loc: '森林入口', target: '野生怪物', lv: 1, exp: 50, gold: 80, item: '', boss: false },
  { id: 3, name: '收集草药', desc: '在森林中收集 3 份草药，帮助受伤的村民', loc: '森林深处', target: '草药', lv: 2, exp: 60, gold: 100, item: '治疗药水', boss: false },
  { id: 4, name: '森林守护者', desc: '击败森林守护者·树精，保护森林和平', loc: '森林祭坛', target: '树精', lv: 3, exp: 150, gold: 200, item: '草系徽章', boss: true },
  { id: 5, name: '穿越火山口', desc: '击败 5 只火山怪物，开辟前进道路', loc: '火山口', target: '火焰怪物', lv: 5, exp: 120, gold: 180, item: '', boss: false },
  { id: 6, name: '解救矿工', desc: '从被困的矿洞中救出 3 名矿工', loc: '矿洞', target: '矿工', lv: 6, exp: 150, gold: 250, item: '火焰护符', boss: false },
  { id: 7, name: '熔岩之心', desc: '击败火山 BOSS·熔岩巨兽', loc: '熔岩核心', target: '熔岩巨兽', lv: 8, exp: 300, gold: 400, item: '火焰徽章', boss: true },
  { id: 8, name: '极寒试炼', desc: '在冰窟中生存并击败 5 只冰系怪物', loc: '冰窟', target: '冰系怪物', lv: 10, exp: 180, gold: 250, item: '', boss: false },
  { id: 9, name: '古代符文', desc: '收集 4 块古代符文碎片', loc: '冰封遗迹', target: '符文碎片', lv: 12, exp: 200, gold: 300, item: '寒冰之杖', boss: false },
  { id: 10, name: '冰霜女王', desc: '击败遗迹守护者·冰霜女王', loc: '冰霜王座', target: '冰霜女王', lv: 15, exp: 500, gold: 600, item: '冰霜徽章', boss: true },
  { id: 11, name: '暗影渗透', desc: '击败 10 只暗影怪物，削弱暗影势力', loc: '暗影城外围', target: '暗影怪物', lv: 18, exp: 250, gold: 350, item: '', boss: false },
  { id: 12, name: '情报收集', desc: '从暗影信徒那里获取 3 份情报', loc: '暗影城', target: '暗影信徒', lv: 20, exp: 300, gold: 400, item: '', boss: false },
  { id: 13, name: '拯救人质', desc: '从暗影监狱中救出 5 名被囚禁的训练师', loc: '暗影监狱', target: '人质', lv: 22, exp: 350, gold: 500, item: '暗影披风', boss: false },
  { id: 14, name: '暗影议会', desc: '击败暗影议会三大护法', loc: '议会大厅', target: '暗影护法', lv: 25, exp: 600, gold: 800, item: '暗影徽章', boss: true },
  { id: 15, name: '飞升试炼', desc: '通过天空之塔的 10 层考验', loc: '天空之塔', target: '守塔者', lv: 30, exp: 400, gold: 500, item: '', boss: false },
  { id: 16, name: '风之祝福', desc: '收集风之精灵的祝福，击败 5 只飞行系怪物', loc: '天空之城', target: '飞行系怪物', lv: 32, exp: 450, gold: 600, item: '风之羽翼', boss: false },
  { id: 17, name: '风暴之眼', desc: '击败天空守护者·风暴巨龙', loc: '风暴之眼', target: '风暴巨龙', lv: 35, exp: 800, gold: 1000, item: '天空徽章', boss: true },
  { id: 18, name: '四天王挑战', desc: '依次击败四大天王', loc: '天王殿堂', target: '四大天王', lv: 40, exp: 1000, gold: 1500, item: '', boss: true },
  { id: 19, name: '冠军之路', desc: '击败现任冠军', loc: '冠军殿堂', target: '现任冠军', lv: 45, exp: 1500, gold: 2000, item: '冠军奖杯', boss: true },
  { id: 20, name: '混沌之源', desc: '前往异空间，击败混沌之主', loc: '异空间', target: '混沌之主', lv: 50, exp: 2000, gold: 3000, item: '传说徽章', boss: true },
  { id: 21, name: '究极异兽', desc: '击败所有究极异兽', loc: '究极空间', target: '究极异兽', lv: 60, exp: 3000, gold: 5000, item: '究极徽章', boss: true },
  { id: 22, name: '神之试炼', desc: '击败创世之神', loc: '神之领域', target: '创世之神', lv: 80, exp: 5000, gold: 10000, item: '神之徽章', boss: true }
];

// 实时内容文本来源（按顺序尝试，第一个成功的生效）：
// 1. 同目录 site.txt —— 官网部署在 GitHub Pages 后就是仓库里的这份文件，改完提交即生效
// 2. 霓猫云分享接口 —— 想改成在云盘上更新文本时用（需后端返回跨域头）
// 3. 都失败则保留页面内置的默认内容
const LIVE_LOCAL_TEXT = 'site.txt';
const LIVE_SHARE_TOKEN = 'smxu8bydq9yysl0nc0cb2gq';
const LIVE_SHARE_APIS = [
  'https://vitalitycat.com/api/public/' + LIVE_SHARE_TOKEN
];

function parseSiteText(text) {
  const data = { globals: {}, sections: {}, plainLines: [] };
  let current = data.globals;
  String(text || '').split(/\r?\n/).forEach(function (raw) {
    const line = raw.trim();
    if (!line || line.charAt(0) === '#') return;
    const section = line.match(/^\[(.+)\]$/);
    if (section) {
      const name = section[1].trim().toLowerCase();
      if (!data.sections[name]) data.sections[name] = {};
      current = data.sections[name];
      return;
    }
    const match = line.match(/^([^=＝]+)[=＝](.*)$/);
    if (!match) {
      data.plainLines.push(line);
      return;
    }
    const key = match[1].trim();
    const value = match[2].trim();
    if (!value && key !== '公告' && key !== 'notice') return;
    if (!current[key]) current[key] = [];
    current[key].push(value);
  });
  // 纯文本更新说明（没有键=值结构）时，整份文本当作更新内容处理
  const hasNotes = !!data.globals['更新内容'] ||
    Object.keys(data.sections).some(function (name) { return !!data.sections[name]['更新内容']; });
  if (!hasNotes && data.plainLines.length) {
    const items = data.plainLines.slice();
    let title = '';
    if (items.length && /更新内容|更新说明|changelog/i.test(items[0])) {
      title = items.shift();
      const verMatch = title.match(/v?(\d+\.\d+\.\d+)/i);
      if (verMatch && data.globals['版本'] === undefined) data.globals['版本'] = 'v' + verMatch[1];
    }
    if (items.length) data.globals['更新内容'] = items;
    if (title) data.globals['更新标题'] = title;
  }
  return data;
}

function firstValue(map, key) {
  return map && map[key] && map[key].length ? map[key][0] : undefined;
}

function listValues(map, key) {
  return map && map[key] ? map[key] : [];
}

function splitPair(value) {
  return String(value).split('|').map(function (part) { return part.trim(); });
}

function escapeHtml(text) {
  return String(text == null ? '' : text)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function fillPlaceholders(text, ver) {
  const petCount = (typeof PET_DATA !== 'undefined' && Array.isArray(PET_DATA)) ? PET_DATA.length : 166;
  return String(text == null ? '' : text)
    .replace(/\{版本\}/g, ver || '')
    .replace(/\{幻兽数量\}/g, String(petCount))
    .replace(/\{主线数量\}/g, String(MISSIONS.length));
}

function formatInline(text, ver) {
  return escapeHtml(fillPlaceholders(text, ver)).replace(/`([^`\n]+)`/g, '<code>$1</code>');
}

function setTextById(id, text) {
  const el = document.getElementById(id);
  if (el) el.textContent = text;
}

function runCounter(el) {
  const target = Number(el.getAttribute('data-count')) || 0;
  const suffix = el.getAttribute('data-suffix') || '';
  const start = performance.now();
  function frame(now) {
    const progress = Math.min((now - start) / 1100, 1);
    const value = Math.floor(target * (1 - Math.pow(1 - progress, 3)));
    el.textContent = value + suffix;
    if (progress < 1) requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
}

function bindCardTilt() {
  if (!window.matchMedia || !window.matchMedia('(pointer: fine)').matches) return;
  document.querySelectorAll('.card').forEach(function (card) {
    if (card.dataset.tiltBound) return;
    card.dataset.tiltBound = '1';
    card.addEventListener('mousemove', function (event) {
      const rect = card.getBoundingClientRect();
      const x = (event.clientX - rect.left) / rect.width - 0.5;
      const y = (event.clientY - rect.top) / rect.height - 0.5;
      card.style.setProperty('--rx', (-y * 8).toFixed(2) + 'deg');
      card.style.setProperty('--ry', (x * 8).toFixed(2) + 'deg');
    });
    card.addEventListener('mouseleave', function () {
      card.style.setProperty('--rx', '0deg');
      card.style.setProperty('--ry', '0deg');
    });
  });
}

function applySectionHead(selector, map, ver) {
  const root = document.querySelector(selector);
  if (!root || !map) return;
  const tag = firstValue(map, '标签');
  const title = firstValue(map, '标题');
  const desc = firstValue(map, '描述');
  const tagEl = root.querySelector('.sec-head .sec-tag');
  const titleEl = root.querySelector('.sec-head .sec-title');
  const descEl = root.querySelector('.sec-head .sec-desc');
  if (tagEl && tag !== undefined) tagEl.textContent = fillPlaceholders(tag, ver);
  if (titleEl && title !== undefined) titleEl.textContent = fillPlaceholders(title, ver);
  if (descEl && desc !== undefined) descEl.textContent = fillPlaceholders(desc, ver);
}

function applyHero(hero, ver) {
  const lines = listValues(hero, '主标题');
  const h1 = document.querySelector('.hero-copy h1');
  if (h1 && lines.length) {
    h1.innerHTML = lines.map(function (line) { return escapeHtml(fillPlaceholders(line, ver)); }).join('<br>') + '<span class="type-cursor"></span>';
  }
  const sub = document.querySelector('.hero-sub');
  const subText = firstValue(hero, '副标题');
  if (sub && subText !== undefined) sub.textContent = fillPlaceholders(subText, ver);
  const badge = firstValue(hero, '徽标');
  if (badge !== undefined && ver) setTextById('liveBadge', ver + ' · ' + fillPlaceholders(badge, ver));
  const heroDl = document.getElementById('heroDownloadBtn');
  const heroDlText = firstValue(hero, '主按钮');
  if (heroDl && heroDlText !== undefined) heroDl.textContent = fillPlaceholders(heroDlText, ver);
  const ghost = document.querySelector('.hero-cta .btn-ghost');
  const ghostText = firstValue(hero, '次按钮');
  if (ghost && ghostText !== undefined) ghost.textContent = fillPlaceholders(ghostText, ver);
  const metaWrap = document.querySelector('.hero-meta');
  const metaLines = listValues(hero, '信息');
  if (metaWrap && metaLines.length) {
    metaWrap.innerHTML = metaLines.map(function (line) {
      const pair = splitPair(line);
      return '<span>' + escapeHtml(pair[0] || '') + ' <b>' + escapeHtml(fillPlaceholders(pair[1] || '', ver)) + '</b></span>';
    }).join('');
  }
  const egg = document.querySelector('.egg-caption');
  const eggText = firstValue(hero, '幻兽蛋说明');
  if (egg && eggText !== undefined) egg.textContent = fillPlaceholders(eggText, ver);
}

function applyStats(map, ver) {
  const wrap = document.querySelector('.stats');
  const raw = listValues(map, '统计');
  if (!wrap || !raw.length) return;
  const items = raw.map(function (line) {
    const pair = splitPair(line);
    return { value: fillPlaceholders(pair[0] || '', ver), label: fillPlaceholders(pair[1] || '', ver) };
  });
  const existing = wrap.querySelectorAll('.stat');
  function buildStat(it) {
    const m = it.value.match(/^(\d+)(\D*)$/);
    const countAttr = m ? ' data-count="' + m[1] + '"' + (m[2] ? ' data-suffix="' + escapeHtml(m[2]) + '"' : '') : '';
    return '<div class="stat reveal in"><div class="num"' + countAttr + '>' + escapeHtml(it.value) + '</div><div class="lbl">' + escapeHtml(it.label) + '</div></div>';
  }
  if (existing.length !== items.length) {
    wrap.innerHTML = items.map(buildStat).join('');
    wrap.querySelectorAll('.num[data-count]').forEach(function (el) { runCounter(el); });
    return;
  }
  existing.forEach(function (stat, i) {
    const num = stat.querySelector('.num');
    const lbl = stat.querySelector('.lbl');
    if (num && num.textContent.trim() !== items[i].value) {
      num.textContent = items[i].value;
      const m = items[i].value.match(/^(\d+)(\D*)$/);
      if (m) {
        num.setAttribute('data-count', m[1]);
        num.setAttribute('data-suffix', m[2] || '');
        runCounter(num);
      } else {
        num.removeAttribute('data-count');
        num.removeAttribute('data-suffix');
      }
    }
    if (lbl && lbl.textContent.trim() !== items[i].label) lbl.textContent = items[i].label;
  });
}

function applyCards(selector, map, ver) {
  const wrap = document.querySelector(selector);
  const raw = listValues(map, '卡片');
  if (!wrap || !raw.length) return;
  wrap.innerHTML = raw.map(function (line, i) {
    const p = splitPair(line);
    return '<article class="card c' + ((i % 6) + 1) + ' reveal in">' +
      '<div class="card-icon">' + escapeHtml(p[0] || '') + '</div>' +
      '<h3>' + escapeHtml(fillPlaceholders(p[1] || '', ver)) + '</h3>' +
      '<p>' + escapeHtml(fillPlaceholders(p[2] || '', ver)) + '</p></article>';
  }).join('');
  bindCardTilt();
}

function applyDex(map, ver) {
  applySectionHead('#pets', map, ver);
  const search = document.getElementById('petSearch');
  const placeholder = firstValue(map, '搜索提示');
  if (search && placeholder !== undefined) search.setAttribute('placeholder', fillPlaceholders(placeholder, ver));
  const hint = document.querySelector('#pets .dex-hint');
  const hintText = firstValue(map, '提示');
  if (hint && hintText !== undefined) hint.textContent = fillPlaceholders(hintText, ver);
  const empty = document.getElementById('petEmpty');
  const emptyText = firstValue(map, '空状态');
  if (empty && emptyText !== undefined) empty.textContent = fillPlaceholders(emptyText, ver);
}

function applyToolbox(map, ver) {
  const block = document.querySelector('#toolbox .list-block');
  if (!block) return;
  const tag = block.querySelector('.sec-tag');
  const h2 = block.querySelector('h2');
  const sub = block.querySelector('.sub');
  if (tag && firstValue(map, '标签') !== undefined) tag.textContent = fillPlaceholders(firstValue(map, '标签'), ver);
  if (h2 && firstValue(map, '标题') !== undefined) h2.textContent = fillPlaceholders(firstValue(map, '标题'), ver);
  if (sub && firstValue(map, '副标题') !== undefined) sub.textContent = fillPlaceholders(firstValue(map, '副标题'), ver);
  const tools = listValues(map, '工具');
  const tlist = block.querySelector('.tlist');
  if (tlist && tools.length) {
    tlist.innerHTML = tools.map(function (line) {
      const p = splitPair(line);
      return '<li><span class="t-ico">' + escapeHtml(p[0] || '') + '</span><div><div class="t-t">' +
        escapeHtml(fillPlaceholders(p[1] || '', ver)) + '</div><div class="t-d">' +
        escapeHtml(fillPlaceholders(p[2] || '', ver)) + '</div></div></li>';
    }).join('');
  }
  const panel = document.querySelector('#toolbox .panel');
  if (panel) {
    const panelTitle = panel.querySelector('h3');
    const panelTitleText = firstValue(map, '面板标题');
    if (panelTitle && panelTitleText !== undefined) panelTitle.textContent = fillPlaceholders(panelTitleText, ver);
    const items = listValues(map, '面板条目');
    const ul = panel.querySelector('ul');
    if (ul && items.length) {
      ul.innerHTML = items.map(function (item) {
        return '<li><span class="chk">✔</span><span>' + formatInline(item, ver) + '</span></li>';
      }).join('');
    }
  }
}

function applyChangelog(sec, globals, ver) {
  applySectionHead('#changelog', sec, ver);
  const title = firstValue(globals, '更新标题') !== undefined ? firstValue(globals, '更新标题') : firstValue(sec, '更新标题');
  let items = listValues(globals, '更新内容');
  if (!items.length) items = listValues(sec, '更新内容');
  const titleEl = document.getElementById('liveChangelogTitle');
  const listEl = document.getElementById('liveChangelogList');
  if (titleEl) {
    if (title !== undefined) {
      titleEl.textContent = (ver ? ver + ' · ' : '') + fillPlaceholders(title, ver);
    } else if (ver) {
      const old = titleEl.textContent;
      const sep = old.indexOf(' · ');
      titleEl.textContent = ver + (sep !== -1 ? old.slice(sep) : '');
    }
  }
  if (listEl && items.length) {
    listEl.innerHTML = items.map(function (item) {
      return '<li><span class="chk">✔</span><span>' + formatInline(item, ver) + '</span></li>';
    }).join('');
  }
}

function applyDownload(map, ver) {
  const root = document.querySelector('#download');
  const wrap = root && root.querySelector('.dl-wrap');
  if (wrap) {
    const verTip = firstValue(map, '版本提示');
    if (verTip !== undefined) setTextById('liveDlVer', fillPlaceholders(verTip, ver));
    const title = firstValue(map, '标题');
    const h2 = wrap.querySelector('h2');
    if (h2 && title !== undefined) h2.textContent = fillPlaceholders(title, ver);
    const descLines = listValues(map, '简介');
    const p = wrap.querySelector('p');
    if (p && descLines.length) {
      p.innerHTML = descLines.map(function (line) { return escapeHtml(fillPlaceholders(line, ver)); }).join('<br>');
    }
    const btnText = firstValue(map, '主按钮');
    const dlBtn = document.getElementById('downloadBtn');
    if (dlBtn && btnText !== undefined) dlBtn.textContent = fillPlaceholders(btnText, ver);
    const copyText = firstValue(map, '复制按钮');
    const copyBtn = document.getElementById('copyLink');
    if (copyBtn && copyText !== undefined) copyBtn.textContent = fillPlaceholders(copyText, ver);
    const note = firstValue(map, '提示');
    const hint = document.getElementById('copyHint');
    if (hint && note !== undefined) hint.innerHTML = formatInline(note, ver);
  }
  const stepsWrap = root && root.querySelector('.dl-steps');
  const stepLines = listValues(map, '步骤');
  if (stepsWrap && stepLines.length) {
    stepsWrap.innerHTML = stepLines.map(function (line, i) {
      const p = splitPair(line);
      return '<div class="step"><div class="n">' + (i + 1) + '</div><div class="t">' +
        escapeHtml(fillPlaceholders(p[0] || '', ver)) + '</div><div class="d">' +
        escapeHtml(fillPlaceholders(p[1] || '', ver)) + '</div></div>';
    }).join('');
  }
}

function applyAbout(map, ver) {
  applySectionHead('#about', map, ver);
  const info = document.querySelector('#about .author-info');
  if (!info) return;
  const name = firstValue(map, '名称');
  const role = firstValue(map, '身份');
  const h2 = info.querySelector('h2');
  if (h2 && name !== undefined) h2.textContent = fillPlaceholders(name, ver);
  const subtitle = info.querySelector('.subtitle');
  if (subtitle && role !== undefined) subtitle.textContent = fillPlaceholders(role, ver);
  const meta = info.querySelector('.author-meta');
  const rows = listValues(map, '资料').map(function (line) {
    const p = splitPair(line);
    return '<li><b>' + escapeHtml(fillPlaceholders(p[0] || '', ver)) + '</b> ' + escapeHtml(fillPlaceholders(p[1] || '', ver)) + '</li>';
  });
  const contactText = firstValue(map, '联系显示');
  const wechat = firstValue(map, '微信号');
  if (contactText !== undefined) {
    const label = firstValue(map, '联系标签') !== undefined ? firstValue(map, '联系标签') : '联系方式';
    rows.push('<li><b>' + escapeHtml(fillPlaceholders(label, ver)) + '</b> <span class="contact">' + escapeHtml(fillPlaceholders(contactText, ver)) + '</span>' +
      (wechat ? '<button class="mini-copy" type="button" data-copy="' + escapeHtml(wechat) + '" aria-label="复制微信号">复制</button>' : '') + '</li>');
  }
  if (meta && rows.length) meta.innerHTML = rows.join('');
}

function applyFaq(map, ver) {
  applySectionHead('#faq', map, ver);
  const wrap = document.querySelector('#faq .faq');
  const qa = listValues(map, '问答');
  if (!wrap || !qa.length) return;
  wrap.innerHTML = qa.map(function (line, i) {
    const p = splitPair(line);
    return '<div class="faq-item' + (i === 0 ? ' open' : '') + '"><div class="faq-q">' +
      escapeHtml(fillPlaceholders(p[0] || '', ver)) + '</div><div class="faq-a"><p>' +
      formatInline(p[1] || '', ver) + '</p></div></div>';
  }).join('');
}

function applySource(map, ver) {
  const root = document.querySelector('#source .buy');
  if (!root) return;
  const plan = root.querySelector('.buy-plan');
  if (plan && firstValue(map, '标签') !== undefined) plan.textContent = fillPlaceholders(firstValue(map, '标签'), ver);
  const price = firstValue(map, '价格');
  if (price !== undefined) {
    const code = root.querySelector('.buy-code');
    if (code) code.innerHTML = '<span class="cur">¥</span>' + escapeHtml(price);
    const navPrice = document.querySelector('.nav-source b');
    if (navPrice) navPrice.textContent = '¥' + price;
  }
  const sub = root.querySelector('.buy-sub');
  if (sub && firstValue(map, '说明') !== undefined) sub.textContent = fillPlaceholders(firstValue(map, '说明'), ver);
  const items = listValues(map, '条目');
  const list = root.querySelector('.buy-list');
  if (list && items.length) {
    list.innerHTML = items.map(function (item) {
      return '<li><span class="tick">✓</span><span>' + escapeHtml(fillPlaceholders(item, ver)) + '</span></li>';
    }).join('');
  }
  const contact = root.querySelector('.buy-contact');
  if (contact) {
    const b = contact.querySelector('b');
    const contactText = firstValue(map, '联系');
    if (b && contactText !== undefined) b.textContent = fillPlaceholders(contactText, ver);
    const wechat = firstValue(map, '微信号');
    const copyButton = contact.querySelector('.mini-copy');
    if (copyButton && wechat !== undefined) copyButton.setAttribute('data-copy', wechat);
  }
  const flow = [];
  listValues(map, '流程').forEach(function (line) {
    splitPair(line).forEach(function (part) { if (part) flow.push(part); });
  });
  const steps = root.querySelector('.buy-steps');
  if (steps && flow.length) {
    const circled = ['①', '②', '③', '④', '⑤', '⑥', '⑦', '⑧'];
    steps.innerHTML = flow.map(function (line, i) {
      return '<span class="step">' + (circled[i] || (i + 1)) + ' ' + escapeHtml(fillPlaceholders(line, ver)) + '</span>';
    }).join('<i>→</i>');
  }
}

function applyFriends(map, ver) {
  applySectionHead('#friends', map, ver);
  const grid = document.querySelector('#friends .friend-grid');
  const links = listValues(map, '友链');
  if (!grid || !links.length) return;
  grid.innerHTML = links.map(function (line, i) {
    const p = splitPair(line);
    return '<a class="friend-card f' + ((i % 3) + 1) + ' reveal in" href="' + escapeHtml(p[3] || '#') + '" target="_blank" rel="noopener noreferrer">' +
      '<span class="friend-icon">' + escapeHtml(p[0] || '') + '</span>' +
      '<h3>' + escapeHtml(fillPlaceholders(p[1] || '', ver)) + '</h3>' +
      '<p>' + escapeHtml(fillPlaceholders(p[2] || '', ver)) + '</p>' +
      '<span class="friend-go">访问网站 →</span></a>';
  }).join('');
}

function applySiteConfig(data) {
  if (!data) return;
  const G = data.globals || {};
  const S = data.sections || {};
  const verEl = document.getElementById('liveHeroMeta');
  const hasVersion = firstValue(G, '版本') !== undefined;
  let ver = firstValue(G, '版本');
  if (hasVersion) ver = /^v/i.test(ver) ? 'v' + ver.slice(1) : 'v' + ver;
  else ver = verEl ? verEl.textContent.trim() : '';

  if (ver) {
    setTextById('liveHeroMeta', ver);
    setTextById('liveStatVersion', ver);
    setTextById('liveFooterVersion', ver);
  }
  if (hasVersion) {
    setTextById('liveBadge', ver + ' · 完全免费 · 持续更新');
    setTextById('heroDownloadBtn', '⬇ 下载 ' + ver);
    setTextById('liveDlVer', '🟢 当前最新版本：' + ver);
    setTextById('liveNoteVersion', ver);
    setTextById('liveFaqVersion', ver);
  }
  const pageTitle = firstValue(G, '页面标题');
  if (pageTitle) document.title = fillPlaceholders(pageTitle, ver);
  const metaDesc = document.getElementById('metaDescription');
  const pageDesc = firstValue(G, '页面描述');
  if (metaDesc) {
    if (pageDesc !== undefined) metaDesc.setAttribute('content', fillPlaceholders(pageDesc, ver));
    else if (hasVersion) metaDesc.setAttribute('content', '《幻兽纪元》官方网站：宠物养成、剧情冒险、无尽挑战、联机对决与自动更新。了解 ' + ver + ' 更新内容并下载游戏。');
  }
  const downloadUrl = firstValue(G, '下载链接');
  if (downloadUrl) {
    const downloadBtn = document.getElementById('downloadBtn');
    const copyLinkBtn = document.getElementById('copyLink');
    if (downloadBtn) downloadBtn.setAttribute('href', downloadUrl);
    if (copyLinkBtn) copyLinkBtn.setAttribute('data-link', downloadUrl);
  }
  const notice = firstValue(G, '公告') !== undefined ? firstValue(G, '公告') : firstValue(S.hero || {}, '公告');
  if (notice !== undefined) {
    const noticeEl = document.getElementById('liveNotice');
    if (noticeEl) {
      noticeEl.textContent = notice ? fillPlaceholders(notice, ver) : '';
      noticeEl.hidden = !notice;
    }
  }
  applyChangelog(S.changelog || {}, G, ver);
  if (S.hero) applyHero(S.hero, ver);
  if (S.stats) applyStats(S.stats, ver);
  if (S.features) {
    applySectionHead('#features', S.features, ver);
    applyCards('#features .features', S.features, ver);
  }
  if (S.dex) applyDex(S.dex, ver);
  if (S.gameplay) {
    applySectionHead('#gameplay', S.gameplay, ver);
    applyCards('#gameplay .features', S.gameplay, ver);
  }
  if (S.journey) applySectionHead('#journey', S.journey, ver);
  if (S.toolbox) applyToolbox(S.toolbox, ver);
  if (S.download) applyDownload(S.download, ver);
  if (S.about) applyAbout(S.about, ver);
  if (S.faq) applyFaq(S.faq, ver);
  if (S.source) applySource(S.source, ver);
  if (S.friends) applyFriends(S.friends, ver);
}

function decodeLiveText(buffer) {
  const bytes = buffer instanceof Uint8Array ? buffer : new Uint8Array(buffer);
  try {
    return new TextDecoder('utf-8', { fatal: true }).decode(bytes);
  } catch (utf8Error) {
    try {
      return new TextDecoder('gb18030').decode(bytes);
    } catch (gbError) {
      return new TextDecoder('utf-8').decode(bytes);
    }
  }
}

function liveCacheUrl(url) {
  return url + (url.indexOf('?') === -1 ? '?' : '&') + '_t=' + Date.now();
}

function findTextItemId(meta) {
  if (!meta) return '';
  if (meta.item && meta.item.id && (meta.item.type === 'file' || !meta.item.type)) return meta.item.id;
  const items = Array.isArray(meta.items) ? meta.items : [];
  for (let i = 0; i < items.length; i++) {
    const it = items[i];
    if (!it || !it.id || it.type === 'folder') continue;
    if (/\.txt$/i.test(it.name || '')) return it.id;
  }
  for (let i = 0; i < items.length; i++) {
    const it = items[i];
    if (it && it.id && it.type === 'file') return it.id;
  }
  return '';
}

function fetchLiveText() {
  const headers = { 'Cache-Control': 'no-cache' };
  let lastError = null;
  function attempt(index) {
    if (index >= LIVE_SHARE_APIS.length) return Promise.reject(lastError || new Error('无法读取分享文本'));
    const api = LIVE_SHARE_APIS[index];
    return fetch(liveCacheUrl(api), { cache: 'no-store', headers: headers })
      .then(function (res) {
        if (!res.ok) throw new Error('HTTP ' + res.status);
        return res.json();
      })
      .then(function (meta) {
        const itemId = findTextItemId(meta);
        if (!itemId) throw new Error('分享内容为空');
        return fetch(liveCacheUrl(api + '/item/' + encodeURIComponent(itemId) + '/text'), { cache: 'no-store', headers: headers });
      })
      .then(function (res) {
        if (!res.ok) throw new Error('HTTP ' + res.status);
        return res.json();
      })
      .then(function (data) {
        if (!data || typeof data.content !== 'string') throw new Error('分享文本为空');
        return data.content;
      })
      .catch(function (error) {
        lastError = error;
        return attempt(index + 1);
      });
  }
  return attempt(0);
}

function fetchLocalText() {
  return fetch(liveCacheUrl(LIVE_LOCAL_TEXT), { cache: 'no-store' })
    .then(function (res) {
      if (!res.ok) throw new Error('HTTP ' + res.status);
      return res.text();
    });
}

function initLiveConfig() {
  if (typeof fetch !== 'function') return;
  fetchLocalText()
    .then(function (text) { applySiteConfig(parseSiteText(text)); })
    .catch(function () {
      // 同目录 site.txt 读不到时（本地直接打开文件等）再试霓猫云分享接口
      return fetchLiveText()
        .then(function (text) { applySiteConfig(parseSiteText(text)); })
        .catch(function () { /* 保留页面内置默认内容 */ });
    });
}

initLiveConfig();

document.addEventListener('DOMContentLoaded', function () {
  const loader = document.getElementById('loader');
  const progress = document.getElementById('progress');
  const nav = document.getElementById('nav');
  const menuToggle = document.querySelector('.menu-toggle');
  const navLinks = document.getElementById('navLinks');
  const toTop = document.getElementById('toTop');
  const cursorGlow = document.getElementById('cursorGlow');
  const copyBtn = document.getElementById('copyLink');
  const copyHint = document.getElementById('copyHint');
  const toast = document.getElementById('toast');
  let toastTimer = null;

  function showToast(message) {
    if (!toast) return;
    toast.textContent = message;
    toast.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { toast.classList.remove('show'); }, 2200);
  }

  function petTotal(p) { return p[3] + p[4] + p[5] + p[6] + p[7] + p[8]; }

  function typeEmoji(type) { return TYPE_EMOJI[type] || '✦'; }

  function statBar(label, value, max) {
    const pct = Math.max(4, Math.min(100, Math.round(value / max * 100)));
    return '<div class="bar-row"><span>' + label + '</span><span class="bar-track"><span class="bar-fill" style="width:' + pct + '%"></span></span><span>' + value + '</span></div>';
  }

  function typeBadges(p) {
    return [p[1], p[2]].filter(Boolean).map(function (t) {
      return '<span class="type-badge" data-type="' + t + '">' + t + '</span>';
    }).join('');
  }

  function openPetModal(p, index) {
    const modal = document.getElementById('petModal');
    const body = document.getElementById('petModalBody');
    if (!modal || !body) return;
    const main = p[1] || '普';
    const stats = [
      ['生命 HP', p[3]], ['攻击', p[4]], ['防御', p[5]],
      ['特攻', p[6]], ['特防', p[7]], ['速度', p[8]]
    ];
    body.style.setProperty('--main-type-color', TYPE_COLORS[main] || '#6c5ce7');
    body.innerHTML =
      '<div class="modal-pet-head"><div class="modal-avatar">' + typeEmoji(main) + '</div><div>' +
      '<h3 id="petModalName">' + p[0] + '</h3>' +
      '<p>NO.' + String(index + 1).padStart(3, '0') + ' · ' + [p[1], p[2]].filter(Boolean).join(' / ') + ' · 综合 ' + petTotal(p) + '</p>' +
      '</div></div>' +
      '<div class="pet-types">' + typeBadges(p) + '</div>' +
      '<div class="modal-stats">' + stats.map(function (s) {
        return '<div class="modal-stat"><span>' + s[0] + '</span><b>' + s[1] + '</b></div>';
      }).join('') + '</div>' +
      '<div class="modal-ability-box">特性：<b>' + p[9] + '</b><br>搭配属性克制与技能选择，才能发挥它的最大价值。</div>';
    modal.classList.add('open');
    modal.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
  }

  function closePetModal() {
    const modal = document.getElementById('petModal');
    if (!modal) return;
    modal.classList.remove('open');
    modal.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
  }

  function initPetDex() {
    const grid = document.getElementById('petGrid');
    const search = document.getElementById('petSearch');
    const filters = document.getElementById('petFilters');
    const sort = document.getElementById('petSort');
    const count = document.getElementById('petCount');
    const empty = document.getElementById('petEmpty');
    const more = document.getElementById('petMore');
    if (!grid || !search || !filters || typeof PET_DATA === 'undefined' || !Array.isArray(PET_DATA)) return;

    const entries = PET_DATA.map(function (p, i) { return { p: p, i: i }; });
    const PAGE_SIZE = 24;
    let visibleCount = PAGE_SIZE;
    let activeType = 'all';

    const typeOrder = Object.keys(TYPE_COLORS).filter(function (t) {
      return entries.some(function (e) { return e.p[1] === t || e.p[2] === t; });
    });
    filters.innerHTML = '<button class="chip active" type="button" data-type="all">全部 ' + entries.length + '</button>' +
      typeOrder.map(function (t) { return '<button class="chip" type="button" data-type="' + t + '">' + t + '</button>'; }).join('');

    function getFiltered() {
      const query = search.value.trim().toLowerCase();
      let result = entries.filter(function (entry) {
        const p = entry.p;
        const typeOk = activeType === 'all' || p[1] === activeType || p[2] === activeType;
        const haystack = [p[0], p[1], p[2], p[9]].filter(Boolean).join(' ').toLowerCase();
        return typeOk && (!query || haystack.indexOf(query) !== -1);
      });
      const mode = sort ? sort.value : 'default';
      if (mode === 'total') result.sort(function (a, b) { return petTotal(b.p) - petTotal(a.p); });
      if (mode === 'speed') result.sort(function (a, b) { return b.p[8] - a.p[8]; });
      if (mode === 'hp') result.sort(function (a, b) { return b.p[3] - a.p[3]; });
      return result;
    }

    function render() {
      const list = getFiltered();
      if (count) count.textContent = list.length === entries.length
        ? '共 ' + list.length + ' 只幻兽'
        : '找到 ' + list.length + ' / ' + entries.length + ' 只幻兽';
      if (empty) empty.hidden = list.length > 0;
      const shown = list.slice(0, visibleCount);
      grid.innerHTML = shown.map(function (entry) {
        const p = entry.p;
        const main = p[1] || '普';
        return '<article class="pet-card" tabindex="0" role="button" data-index="' + entry.i + '" style="--main-type-color:' + (TYPE_COLORS[main] || '#6c5ce7') + '">' +
          '<div class="pet-total">' + petTotal(p) + '</div>' +
          '<div class="pet-top"><div class="pet-avatar">' + typeEmoji(main) + '</div><div>' +
          '<div class="pet-name">' + p[0] + '</div><div class="pet-index">NO.' + String(entry.i + 1).padStart(3, '0') + '</div>' +
          '</div></div><div class="pet-types">' + typeBadges(p) + '</div>' +
          '<div class="pet-bars">' + statBar('HP', p[3], 250) + statBar('攻', p[4], 135) + statBar('速', p[8], 150) + '</div>' +
          '<div class="pet-ability">特性 <b>' + p[9] + '</b></div></article>';
      }).join('');
      if (more) {
        more.hidden = list.length <= visibleCount;
        if (!more.hidden) more.textContent = '加载更多（还有 ' + (list.length - visibleCount) + ' 只）';
      }
    }

    filters.addEventListener('click', function (event) {
      const chip = event.target.closest('.chip');
      if (!chip) return;
      activeType = chip.getAttribute('data-type') || 'all';
      visibleCount = PAGE_SIZE;
      filters.querySelectorAll('.chip').forEach(function (c) { c.classList.toggle('active', c === chip); });
      render();
    });
    search.addEventListener('input', function () { visibleCount = PAGE_SIZE; render(); });
    if (sort) sort.addEventListener('change', function () { visibleCount = PAGE_SIZE; render(); });
    if (more) more.addEventListener('click', function () { visibleCount += PAGE_SIZE; render(); });

    grid.addEventListener('click', function (event) {
      const card = event.target.closest('.pet-card');
      if (!card) return;
      const index = Number(card.getAttribute('data-index'));
      if (entries[index]) openPetModal(entries[index].p, index);
    });
    grid.addEventListener('keydown', function (event) {
      if (event.key !== 'Enter' && event.key !== ' ') return;
      const card = event.target.closest('.pet-card');
      if (!card) return;
      event.preventDefault();
      const index = Number(card.getAttribute('data-index'));
      if (entries[index]) openPetModal(entries[index].p, index);
    });

    render();
  }

  function initJourney() {
    const wrap = document.getElementById('journeyWrap');
    if (!wrap) return;
    wrap.innerHTML = CHAPTERS.map(function (ch) {
      const list = MISSIONS.filter(function (m) { return m.id >= ch.from && m.id <= ch.to; });
      const cards = list.map(function (m) {
        const meta = ['<span>Lv.' + m.lv + '</span>', '<span>' + m.loc + '</span>', '<span>' + m.target + '</span>'];
        if (m.item) meta.push('<span class="reward">' + m.item + '</span>');
        meta.push('<span class="reward">经验 ' + m.exp + ' · 金币 ' + m.gold + '</span>');
        return '<div class="mission' + (m.boss ? ' boss' : '') + '" data-index="' + String(m.id).padStart(2, '0') + '">' +
          '<h4>' + m.name + '</h4><p>' + m.desc + '</p><div class="mission-meta">' + meta.join('') + '</div></div>';
      }).join('');
      return '<article class="chapter"><div class="chapter-head"><h3>' + ch.name + '</h3><span>' +
        String(ch.from).padStart(2, '0') + '–' + String(ch.to).padStart(2, '0') + ' · ' + list.length + ' 段任务</span></div>' +
        '<div class="timeline">' + cards + '</div></article>';
    }).join('');
  }

  function initNavActive() {
    const links = Array.prototype.slice.call(document.querySelectorAll('.nav-links a[href^="#"]'));
    const sections = links.map(function (a) { return document.querySelector(a.getAttribute('href')); }).filter(Boolean);
    if (!('IntersectionObserver' in window) || sections.length === 0) return;
    const observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        links.forEach(function (a) { a.classList.toggle('active', a.getAttribute('href') === '#' + entry.target.id); });
      });
    }, { rootMargin: '-38% 0px -55% 0px', threshold: 0 });
    sections.forEach(function (section) { observer.observe(section); });
  }

  async function copyText(text) {
    try {
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(text);
        return true;
      }
      const input = document.createElement('textarea');
      input.value = text;
      input.style.position = 'fixed';
      input.style.opacity = '0';
      document.body.appendChild(input);
      input.select();
      const ok = document.execCommand('copy');
      document.body.removeChild(input);
      return ok;
    } catch (error) {
      return false;
    }
  }

  let loaderHidden = false;
  function hideLoader() {
    if (loaderHidden || !loader) return;
    loaderHidden = true;
    loader.classList.add('hide');
  }
  // 页面结构就绪后即可隐藏加载动画，不再等大图片下载完；2.5 秒兜底强制隐藏
  if (document.readyState === 'complete' || document.readyState === 'interactive') {
    setTimeout(hideLoader, 650);
  } else {
    document.addEventListener('DOMContentLoaded', function () { setTimeout(hideLoader, 650); });
  }
  window.addEventListener('load', function () { setTimeout(hideLoader, 200); });
  setTimeout(hideLoader, 2500);

  window.addEventListener('scroll', function () {
    const h = document.documentElement;
    const max = h.scrollHeight - h.clientHeight;
    const pct = max > 0 ? (h.scrollTop / max) * 100 : 0;
    if (progress) progress.style.width = pct + '%';
    if (nav) nav.classList.toggle('scrolled', window.scrollY > 20);
    if (toTop) toTop.classList.toggle('show', window.scrollY > 500);
  }, { passive: true });

  if (menuToggle && navLinks) {
    menuToggle.addEventListener('click', function () {
      const open = navLinks.classList.toggle('open');
      menuToggle.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
    navLinks.addEventListener('click', function (event) {
      if (event.target.tagName === 'A') {
        navLinks.classList.remove('open');
        menuToggle.setAttribute('aria-expanded', 'false');
      }
    });
  }

  if (toTop) {
    toTop.addEventListener('click', function () { window.scrollTo({ top: 0, behavior: 'smooth' }); });
  }

  if (cursorGlow && window.matchMedia('(pointer: fine)').matches) {
    window.addEventListener('mousemove', function (event) {
      cursorGlow.style.left = event.clientX + 'px';
      cursorGlow.style.top = event.clientY + 'px';
      cursorGlow.style.opacity = '1';
    }, { passive: true });
    document.addEventListener('mouseleave', function () { cursorGlow.style.opacity = '0'; });
  }

  const canvas = document.getElementById('stars');
  if (canvas) {
    const ctx = canvas.getContext('2d');
    let stars = [];
    let w = 0, h = 0;
    function resize() {
      w = window.innerWidth;
      h = window.innerHeight;
      canvas.width = w;
      canvas.height = h;
      const count = Math.min(160, Math.floor((w * h) / 11000));
      stars = Array.from({ length: count }, function () {
        return { x: Math.random() * w, y: Math.random() * h, r: Math.random() * 1.4 + 0.3, a: Math.random(), s: Math.random() * 0.02 + 0.005 };
      });
    }
    function draw() {
      ctx.clearRect(0, 0, w, h);
      for (const star of stars) {
        star.a += star.s;
        if (star.a > 1 || star.a < 0.15) star.s = -star.s;
        ctx.beginPath();
        ctx.arc(star.x, star.y, star.r, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(255,255,255,' + Math.max(0, Math.min(1, star.a)) + ')';
        ctx.fill();
      }
      requestAnimationFrame(draw);
    }
    resize();
    draw();
    window.addEventListener('resize', resize);
  }

  const revealItems = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('in');
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12 });
    revealItems.forEach(function (item) { observer.observe(item); });
  } else {
    revealItems.forEach(function (item) { item.classList.add('in'); });
  }

  const counters = document.querySelectorAll('[data-count]');
  if ('IntersectionObserver' in window) {
    const counterObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          runCounter(entry.target);
          counterObserver.unobserve(entry.target);
        }
      });
    }, { threshold: 0.6 });
    counters.forEach(function (el) { counterObserver.observe(el); });
  }

  document.querySelectorAll('.faq').forEach(function (faq) {
    faq.addEventListener('click', function (event) {
      const q = event.target.closest('.faq-q');
      if (!q) return;
      const item = q.closest('.faq-item');
      if (!item) return;
      const isOpen = item.classList.contains('open');
      faq.querySelectorAll('.faq-item').forEach(function (other) { other.classList.remove('open'); });
      if (!isOpen) item.classList.add('open');
    });
  });

  bindCardTilt();

  document.addEventListener('click', function (event) {
    const ripple = document.createElement('span');
    ripple.className = 'click-ripple';
    ripple.style.left = event.clientX + 'px';
    ripple.style.top = event.clientY + 'px';
    document.body.appendChild(ripple);
    setTimeout(function () { ripple.remove(); }, 700);
  });

  if (copyBtn) {
    copyBtn.addEventListener('click', async function () {
      const link = copyBtn.getAttribute('data-link') || '';
      const ok = await copyText(link);
      if (copyHint) copyHint.textContent = ok ? '下载链接已复制：' + link : '复制失败，请手动打开分享页下载。';
      showToast(ok ? '下载链接已复制' : '复制失败，请手动复制');
    });
  }

  document.addEventListener('click', async function (event) {
    const button = event.target.closest('[data-copy]');
    if (!button) return;
    const value = button.getAttribute('data-copy') || '';
    const ok = await copyText(value);
    showToast(ok ? '已复制：' + value : '复制失败，请手动选择');
  });

  document.querySelectorAll('[data-close-modal]').forEach(function (el) {
    el.addEventListener('click', closePetModal);
  });

  document.addEventListener('keydown', function (event) {
    if (event.key === 'Escape') {
      closePetModal();
      const searchField = document.getElementById('petSearch');
      if (searchField && document.activeElement === searchField) searchField.blur();
      return;
    }
    if (event.key === '/' && !/^(INPUT|TEXTAREA|SELECT)$/i.test(document.activeElement.tagName)) {
      event.preventDefault();
      const searchField = document.getElementById('petSearch');
      if (searchField) {
        searchField.focus();
        searchField.select();
        showToast('图鉴搜索已聚焦');
      }
    }
  });

  initJourney();
  initPetDex();
  initNavActive();
});
