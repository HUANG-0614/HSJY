// 《幻兽纪元》HTML 版 —— 界面渲染与交互
function esc(s) {
  return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}
function bar(cur, max, cls) {
  const pct = Math.max(0, Math.min(100, Math.round(cur / (max || 1) * 100)));
  return '<div class="bar ' + cls + '"><i style="width:' + pct + '%"></i></div>';
}
function logHtml(n) {
  const arr = G.logs.slice(-(n || 14));
  return arr.map(m => '<p>' + esc(m) + '</p>').join('') || '<p class="muted">……</p>';
}
function typeTag(t) { return '<span class="tag">' + esc(t || '无') + '</span>'; }

function render() {
  const el = document.getElementById('app');
  if (!el) return;
  let html = '';
  try {
    switch (G.view) {
      case 'title': html = viewTitle(); break;
      case 'newgame': html = viewNewGame(); break;
      case 'main': html = viewMain(); break;
      case 'battle': html = viewBattle(); break;
      case 'shop': html = viewShop(); break;
      case 'status': html = viewStatus(); break;
      case 'ach': html = viewAch(); break;
      case 'missions': html = viewMissions(); break;
      case 'arcade': html = viewArcade(); break;
      case 'memory': html = viewMemory(); break;
      case 'speed': html = viewSpeed(); break;
      case 'personal': html = viewPersonal(); break;
      case 'explore': html = viewExplore(); break;
      case 'contest': html = viewContest(); break;
      case 'help': html = viewHelp(); break;
      case 'credits': html = viewCredits(); break;
      case 'stats': html = viewStats(); break;
      case 'duelSetup': html = viewDuelSetup(); break;
      case 'duel': html = viewDuel(); break;
      case 'pokedex': html = viewPokedex(); break;
      case 'dexdetail': html = viewDexDetail(); break;
      case 'badges': html = viewBadges(); break;
      default: html = viewTitle();
    }
  } catch (e) {
    html = '<div class="panel"><h3>渲染出错</h3><p>' + esc(e.message) + '</p><button class="btn" onclick="goTitle()">返回标题</button></div>';
  }
  el.innerHTML = html;
  const lg = document.querySelector('.log');
  if (lg) lg.scrollTop = lg.scrollHeight;
}

// ================= 标题 =================
function viewTitle() {
  const saves = listSaves();
  let list = '';
  if (saves.length === 0) list = '<p class="muted">还没有存档，开始一段新的冒险吧。</p>';
  saves.forEach(name => {
    const d = Store.get('hsy_save_' + name, null);
    const p = d && d.player;
    const info = d && p ? ('训练师 ' + esc(p.name) + ' · ' + esc((p.pets && p.pets[0] ? p.pets[0].name : '?')) + ' Lv.' + (p.pets && p.pets[0] ? p.pets[0].level : 1) + ' · 金币 ' + (p.pets && p.pets[0] ? p.pets[0].gold : 0) + ' · 主线 ' + (d.completedCount || 0) + '/22') : '数据不可用';
    const bak = hasBackup(name) ? '<button class="btn btn-sm" onclick="onRestoreBackup(\'' + esc(name) + '\')">恢复备份</button>' : '';
    list += '<div class="save-item"><div><b>' + esc(name) + '</b><br><small class="muted">' + info + '</small></div>' +
      '<div class="row"><button class="btn btn-sm btn-primary" onclick="onLoadSave(\'' + esc(name) + '\')">读取</button>' +
      '<button class="btn btn-sm" onclick="onBackupSave(\'' + esc(name) + '\')">备份</button>' + bak +
      '<button class="btn btn-sm btn-danger" onclick="onDeleteSave(\'' + esc(name) + '\')">删除</button></div></div>';
  });
  return '<div class="title-screen">' +
    '<div class="title-banner">' + sceneArt('森林', 'title') + '<div class="title-banner-pets">' +
    petArt({ name: '喷火龙', type: '火' }, 84) + petArt({ name: '水箭龟', type: '水' }, 84) + petArt({ name: '妙蛙花', type: '草' }, 84) + petArt({ name: '皮卡丘', type: '电' }, 84) +
    '</div></div>' +
    '<h1>幻兽纪元</h1>' +
    '<div class="sub">网页版 v1.0.4 ｜ 宠物养成 RPG ｜ 完整功能移植</div>' +
    '<div class="panel save-list"><h3>📁 存档</h3>' + list +
    '<div class="row" style="margin-top:12px"><button class="btn btn-primary" onclick="goNewGame()">🎮 新建冒险</button>' +
    '<button class="btn" onclick="G.view=\'help\';render()">📘 游戏说明</button>' +
    '<button class="btn" onclick="G.view=\'credits\';render()">🎬 制作人员</button></div></div>' +
    '<div class="panel save-list" style="margin-top:12px"><h3>📦 存档导入 / 导出</h3>' +
    '<div class="row"><button class="btn btn-primary" onclick="doExportSaves()">💾 导出全部存档（JSON 文件）</button>' +
    '<label class="btn" style="cursor:pointer">📥 导入存档文件<input type="file" accept="application/json,.json" style="display:none" onchange="onImportSaves(this)"></label></div>' +
    '<p class="muted" style="margin:8px 0 0">导出的文件包含全部存档、备份和全局数据，可在另一台设备导入继续游戏。</p></div>' +
    '<p class="muted" style="margin-top:16px">存档保存在浏览器本地 localStorage · 支持多存档与备份</p></div>';
}
function goTitle() { G.view = 'title'; render(); }
function goNewGame() { G.view = 'newgame'; render(); }
function onLoadSave(name) {
  if (loadSave(name)) { log('✅ 存档加载成功：' + name); render(); }
  else { alert('读取失败：存档不存在或已损坏'); }
}
function onDeleteSave(name) {
  if (!confirm('确定删除存档「' + name + '」吗？此操作不可恢复。')) return;
  deleteSave(name); render();
}
function onBackupSave(name) {
  if (backupSave(name)) { alert('已备份存档「' + name + '」'); render(); }
  else alert('备份失败');
}
function onRestoreBackup(name) {
  if (!confirm('用备份覆盖当前存档「' + name + '」？')) return;
  if (restoreBackup(name)) { alert('已恢复备份'); render(); }
  else alert('没有备份');
}

// ================= 新游戏 =================
function viewNewGame() {
  const types = DATA.STARTER_TYPES.map(t => '<option value="' + t + '">' + t + ' 属性</option>').join('');
  return '<div class="panel" style="max-width:640px;margin:30px auto">' +
    '<h2>🎮 新建冒险</h2>' +
    '<div class="form-row"><label style="width:130px">存档名</label><input id="ng-save" type="text" placeholder="例如：冒险一" value="冒险' + (listSaves().length + 1) + '"></div>' +
    '<div class="form-row"><label style="width:130px">游戏模式</label><select id="ng-mode"><option value="story">剧情模式（22 个主线任务）</option><option value="endless">无尽模式（自由探索 25 个地点）</option></select></div>' +
    '<div class="form-row"><label style="width:130px">训练师名字</label><input id="ng-trainer" type="text" placeholder="训练师" value="训练师"></div>' +
    '<div class="form-row"><label style="width:130px">初始宠物属性</label><select id="ng-type">' + types + '</select></div>' +
    '<p class="muted">初始伙伴为同属性数据库第一只宠物（等级 1，初始金币 200）。</p>' +
    '<div class="row" style="margin-top:12px"><button class="btn btn-primary" onclick="onCreateNewGame()">开始冒险</button><button class="btn" onclick="goTitle()">返回</button></div></div>';
}
function onCreateNewGame() {
  const name = (document.getElementById('ng-save').value || '').trim() || ('冒险' + (listSaves().length + 1));
  if (listSaves().includes(name) && !confirm('存档「' + name + '」已存在，确定覆盖吗？')) return;
  const mode = document.getElementById('ng-mode').value;
  const trainer = (document.getElementById('ng-trainer').value || '').trim() || '训练师';
  const type = document.getElementById('ng-type').value;
  createNewGame(name, mode, trainer, type);
}

// ================= 主界面 =================
function menuContinue() {
  if (G.mode === 'story') storyContinue();
  else { G.view = 'explore'; render(); }
}
function menuShop() { G.view = 'shop'; render(); }
function menuStatus() { G.view = 'status'; render(); }
function menuAch() { G.view = 'ach'; render(); }
function menuSave() { saveGame(); render(); }
function menuContest() { G.view = 'contest'; render(); }
function menuAd() { watchAd(); }
function menuDuel() { G.view = 'duelSetup'; render(); }
function menuArcade() { G.view = 'arcade'; render(); }
function menuToggleMode() {
  G.mode = G.mode === 'story' ? 'endless' : 'story';
  log('🔄 切换到 ' + (G.mode === 'story' ? '剧情模式' : '无尽模式') + (G.mode === 'story' ? '（主线 ' + G.completedCount + '/22）' : ''));
  render();
}
function menuPersonal() { G.view = 'personal'; render(); }
function menuMissions() { G.view = 'missions'; render(); }
function menuCredits() { G.view = 'credits'; render(); }
function menuHelp() { G.view = 'help'; render(); }
function menuCheckin() { dailyCheckin(); }
function menuHealAll() { healAllTeam(); }
function menuStats() { G.view = 'stats'; render(); }
function menuQuit() { saveGame(); goTitle(); }
function backMain() { G.view = 'main'; render(); }

function viewMain() {
  if (!G.player || !G.player.pets.length) { G.view = 'title'; return viewTitle(); }
  const p = curPet();
  const amh = actualMaxHp(p), aatk = actualAtk(p), adef = actualDef(p);
  const bestNow = isBestTime(p);
  const slot = timeSlot(new Date().getHours());
  const cm = curMission();
  let quest;
  if (G.mode === 'endless') {
    quest = '<b>无尽模式</b><br><span class="muted">已探索 ' + G.explored.length + ' 个地点 · 点击「继续战斗」选择地点探索</span>';
  } else if (cm) {
    const d = cm.data, st = cm.state;
    quest = '<b>主线 · ' + esc(d[1]) + '</b> <span class="tag">' + esc(d[2]) + '</span><br>' +
      '<span class="muted">' + esc(d[6] + ' / ' + d[5] + ' · ' + d[9] + ' · 目标：' + d[10]) + '</span><br>' +
      '<span class="muted">' + esc(d[12]) + '</span>';
  } else if (allMissionsComplete()) {
    quest = '<b>🎉 所有主线已完成！</b><br><span class="muted">可以切换到无尽模式继续冒险</span>';
  } else {
    quest = '<b>等待任务</b><br><span class="muted">完成/接取下一个主线任务</span>';
  }
  return '<div class="topbar">' +
    '<div class="panel stat-card" style="flex:2;min-width:300px"><div class="hero-line"><div class="hero-pet">' + petArt(p, 106) + '<span class="hero-lv">Lv.' + p.level + '</span></div><div class="stat-card">' +
    '<div class="row" style="justify-content:space-between"><div><b class="acc">' + esc(G.player.name) + '</b> <span class="muted">' + (G.mode === 'story' ? '剧情模式' : '无尽模式') + '</span></div>' +
    '<div class="gold">💰 ' + p.gold + ' 金币</div></div>' +
    '<div class="petline" style="margin-top:6px"><div><b>' + esc(p.evoName || p.name) + '</b> ' + typeTag(p.type) + ' <span class="muted">Lv.' + p.level + '</span></div>' +
    '<div class="muted">HP ' + p.hp + '/' + amh + ' · MP ' + p.mp + '/' + p.maxMp + ' · 攻 ' + aatk + ' · 防 ' + adef + '</div></div>' +
    bar(p.hp, amh, 'hp') + '<div class="muted" style="margin-top:4px">经验 ' + p.exp + '/' + p.expNext + ' · 体力 ' + p.stamina + '/100 · 宝石 ' + p.gems.normal + '/' + p.gems.medium + '/' + p.gems.high + '/' + p.gems.rare + '</div>' + bar(p.exp, p.expNext, 'exp') +
    '<div class="muted" style="margin-top:6px">⏰ 当前时段：' + (slot === -1 ? '普通时段' : slotName(slot)) + ' · 最佳时段：' + slotName(p.bestSlot) + (bestNow ? ' <span class="gold">（最佳攻击时间 +25%！）</span>' : '') + '</div>' +
    '</div></div></div>' +
    '<div class="panel stat-card" style="flex:1;min-width:230px"><div class="sec-title">当前目标（主线 ' + G.completedCount + '/22）</div>' + quest +
    '<div class="muted" style="margin-top:6px">队伍 ' + G.player.pets.length + '/300 · 今日广告剩余 ' + adsLeft() + '/10</div></div>' +
    '</div>' +
    '<div class="panel" style="margin-bottom:12px"><div class="menu-grid">' +
    '<button class="btn btn-primary" onclick="menuContinue()">⚔️ 继续战斗</button>' +
    '<button class="btn" onclick="menuShop()">🛒 商店</button>' +
    '<button class="btn" onclick="menuStatus()">📊 查看状态</button>' +
    '<button class="btn" onclick="menuAch()">🏆 成就</button>' +
    '<button class="btn" onclick="menuDex()">📖 幻兽图鉴</button>' +
    '<button class="btn" onclick="menuBadges()">🏅 徽章收藏</button>' +
    '<button class="btn" onclick="menuSave()">💾 保存</button>' +
    '<button class="btn" onclick="menuContest()">🏟️ 精灵大赛</button>' +
    '<button class="btn" onclick="menuAd()">📺 看广告 (' + adsLeft() + '/10)</button>' +
    '<button class="btn" onclick="menuDuel()">🤝 联机大厅（本地对战）</button>' +
    '<button class="btn" onclick="menuArcade()">🎪 娱乐场</button>' +
    '<button class="btn" onclick="menuToggleMode()">🔄 切换模式</button>' +
    '<button class="btn" onclick="menuPersonal()">👤 个人中心</button>' +
    '<button class="btn" onclick="menuMissions()">📜 任务日志</button>' +
    '<button class="btn" onclick="menuCredits()">🎬 制作人员</button>' +
    '<button class="btn" onclick="menuHelp()">📘 游戏说明</button>' +
    '<button class="btn" onclick="menuCheckin()">📅 每日签到</button>' +
    '<button class="btn" onclick="menuHealAll()">🏥 全队恢复 (500)</button>' +
    '<button class="btn" onclick="menuStats()">📈 战斗统计</button>' +
    '<button class="btn btn-danger" onclick="menuQuit()">🚪 保存并退出</button>' +
    '</div></div>' +
    '<div class="panel"><div class="sec-title">冒险日志（最近 40 条）</div><div class="log">' + logHtml(40) + '</div></div>';
}

// ================= 战斗 =================
function viewBattle() {
  const b = G.battle;
  if (!b) { G.view = 'main'; return viewMain(); }
  const p = curPet(), m = b.monster;
  const amh = actualMaxHp(p);
  let ctxLabel = '战斗';
  if (b.ctx.type === 'mission') { const d = missionData(b.ctx.missionId); if (d) ctxLabel = '主线任务：' + d[1] + '（' + d[9] + '）'; }
  else if (b.ctx.type === 'endless') ctxLabel = '探索：' + DATA.LOCATIONS[b.ctx.locIdx][0];
  else if (b.ctx.type === 'contest' && G.contest) ctxLabel = '精灵大赛 第 ' + G.contest.round + '/10 关（奖金 ' + G.contest.prize + '）';

  const skills = p.skills.map((sk, i) => {
    const dis = sk.cdLeft > 0 || p.mp < sk.mp;
    const tip = sk.dmg > 0 ? ('威力 ' + sk.dmg + ' · MP ' + sk.mp + (sk.el ? ' · ' + sk.el : '') + (sk.cd > 0 ? ' · 冷却 ' + sk.cd : '')) : ('MP ' + sk.mp + ' · ' + sk.desc);
    const ec = sk.el ? ' sk-el-' + sk.el : '';
    return '<button class="btn skill-btn' + ec + '" ' + (dis ? 'disabled' : '') + ' onclick="battleSkill(' + i + ')">' +
      '<b>' + (sk.el ? '<span class="skill-orb">' + esc(sk.el) + '</span>' : '') + esc(sk.name) + '</b>' + (sk.cdLeft > 0 ? ' <span class="muted">冷却 ' + sk.cdLeft + '</span>' : '') +
      '<small>' + esc(tip) + '</small></button>';
  }).join('');

  let ballHtml = '';
  if (b.ctx.type !== 'contest') {
    const balls = p.pokeBalls.map((bl, i) => '<button class="btn btn-sm" onclick="battleBall(' + i + ')">' + esc(bl.name) + ' (' + bl.min + '~' + bl.max + '%)</button>').join('');
    ballHtml = '<div class="sec-title">🎯 精灵球（' + p.pokeBalls.length + '/100）</div>' + (balls || '<span class="muted">背包里没有精灵球</span>');
  }
  const shields = DATA.SHIELDS.map((sh, i) => '<button class="btn btn-sm" ' + (p.shields[i] <= 0 ? 'disabled' : '') + ' onclick="battleShield(' + i + ')">' + esc(sh[0]) + ' ×' + p.shields[i] + '（受 ' + sh[1] + '~' + sh[2] + '%）</button>').join('');

  const locName = b.ctx.type === 'endless' ? DATA.LOCATIONS[b.ctx.locIdx][0] : (b.ctx.type === 'mission' ? (missionData(b.ctx.missionId) || ['', '', '', '', '', '', '', '', '', '未知之地'])[9] : '精灵大赛赛场');
  const foeArt = petArt({ name: m.name, type: m.type, isBoss: m.isBoss }, 150);
  const myArt = petArt(p, 150);
  const stage = '<div class="battle-stage">' + sceneArt(locName) +
    '<div class="stage-fighters">' +
    '<div class="fighter foe-fighter" id="foe-fighter"><div class="fighter-art">' + foeArt + '</div>' +
    '<div class="fighter-info"><div class="fighter-name"><b>' + esc(m.name) + '</b> ' + typeTag(m.type) + (m.isBoss ? ' <span class="tag boss-tag">BOSS</span>' : '') + '</div>' +
    '<div class="muted">Lv.' + m.level + ' · 攻击 ' + m.attack + '</div>' + bar(m.hp, m.maxHp, m.isBoss ? 'boss' : 'hp') + '<div class="fighter-hp">HP ' + m.hp + '/' + m.maxHp + '</div></div></div>' +
    '<div class="vs-badge">VS</div>' +
    '<div class="fighter my-fighter" id="my-fighter"><div class="fighter-art">' + myArt + '</div>' +
    '<div class="fighter-info"><div class="fighter-name"><b>' + esc(p.evoName || p.name) + '</b> ' + typeTag(p.type) + ' <span class="muted">Lv.' + p.level + '</span></div>' +
    '<div class="muted">攻 ' + actualAtk(p) + ' · 防 ' + actualDef(p) + (p.activeBall ? ' · ⚡' + esc(p.activeBall.name) + ' ' + p.ballLeft + ' 场' : '') + '</div>' +
    bar(p.hp, amh, 'hp') + '<div class="fighter-hp">HP ' + p.hp + '/' + amh + '</div>' +
    bar(p.mp, p.maxMp, 'mp') + '<div class="fighter-hp">MP ' + p.mp + '/' + p.maxMp + ' · 回复 ' + p.manaRegen + '</div></div></div>' +
    '</div></div>';

  return '<div class="panel" style="margin-bottom:12px"><div class="row" style="justify-content:space-between"><b class="acc">' + esc(ctxLabel) + '</b>' +
    '<div class="row">' + (b.ctx.type === 'contest' ? '<button class="btn btn-sm btn-danger" onclick="contestForfeit()">放弃比赛</button>' : '') +
    '<button class="btn btn-sm" onclick="battleEscape()">🏃 逃跑 (50%)</button></div></div></div>' +
    stage +
    '<div class="layout2" style="margin-top:12px"><div class="panel"><div class="sec-title">⚔️ 选择技能' + (b.pendingShield >= 0 ? '（🛡️ 本回合已挂盾：' + DATA.SHIELDS[b.pendingShield][0] + '）' : '') + '</div>' +
    '<div class="skill-grid">' + skills + '</div>' +
    '<div class="sec-title">🛡️ 盾牌（本回合减伤，仍可放技能）</div><div class="row">' + shields + '</div>' +
    '<div class="sec-title">💥 必杀技（稀有宝石 ' + p.gems.rare + ' 颗' + (p.usedUltimate ? ' · 本场已使用' : '') + '）</div>' +
    '<button class="btn btn-gold" ' + (p.gems.rare < 1 || p.usedUltimate ? 'disabled' : '') + ' onclick="battleUlt()">💥 ' + esc(DATA.ULT_NAMES[p.type] || '终极冲击') + '（固定 1000 伤害，每场限 1 次）</button>' +
    '<div class="sec-title">' + ballHtml + '</div>' +
    '</div><div class="panel"><div class="sec-title">📜 战斗日志</div><div class="log" style="max-height:420px">' + logHtml(30) + '</div></div></div>';
}
function battleSkill(i) { bUseSkill(i); }
function battleBall(i) { bUseBall(i); }
function battleShield(i) { bSetShield(i); }
function battleUlt() { bUltimate(); }
function contestForfeit() {
  if (!G.battle || G.battle.ctx.type !== 'contest') return;
  if (confirm('确定放弃比赛吗？已赢得的奖金仍会结算。') && G.contest) { G.battle = null; contestFinish(false); }
}
function battleEscape() { bEscape(); }

// ================= 商店 =================
function viewShop() {
  const p = curPet();
  const eq = DATA.EQUIP_SHOP.map((r, i) => '<div class="item"><div><b>' + esc(r[0]) + '</b> <span class="tag">' + esc(r[2]) + '</span><br><small>' + esc(r[1]) + ' · 攻+' + r[3] + ' 防+' + r[4] + ' HP+' + r[5] + ' MP+' + r[6] + '</small></div>' +
    '<button class="btn btn-sm btn-primary" onclick="buyEquip(' + i + ')">' + r[7] + ' 金币</button></div>').join('');
  const inv = p.inventory.length ? p.inventory.map((e, i) => '<div class="item"><div><b>' + esc(e.name) + '</b> <span class="tag">' + esc(e.type) + '</span><br><small>攻+' + e.atk + ' 防+' + e.def + ' HP+' + e.hp + '</small></div>' +
    '<div class="row"><button class="btn btn-sm btn-primary" onclick="equipFromInv(' + i + ')">装备</button><button class="btn btn-sm btn-danger" onclick="discardInv(' + i + ')">丢弃</button></div></div>').join('') : '<span class="muted">背包为空（容量 ' + INV_CAP[p.stage] + '）</span>';
  const equipped = p.equipment.length ? p.equipment.map((e, i) => '<div class="item"><div><b>' + esc(e.name) + '</b> <span class="tag">' + esc(e.type) + '</span><br><small>攻+' + e.atk + ' 防+' + e.def + ' HP+' + e.hp + '</small></div><button class="btn btn-sm" onclick="unequipSlot(' + i + ')">卸下</button></div>').join('') : '<span class="muted">没有装备</span>';
  const eb = DATA.ENERGY_BALLS.map((r, i) => '<div class="item"><div><b>' + esc(r[0]) + '</b> <small>' + esc(r[1]) + ' · 倍率 ' + r[2] + '% · 持续 ' + r[3] + ' 场</small></div><button class="btn btn-sm btn-primary" onclick="buyEnergy(' + i + ')">' + r[4] + ' 金币</button></div>').join('');
  const myEb = p.energyBalls.length ? p.energyBalls.map((b, i) => '<div class="item"><div><b>' + esc(b.name) + '</b> <small>' + esc(b.desc) + ' · ' + b.mult + '% × ' + b.dur + ' 场</small></div><button class="btn btn-sm btn-primary" onclick="useEnergy(' + i + ')">激活</button></div>').join('') : '<span class="muted">没有能量球</span>';
  const pb = DATA.POKE_BALLS.map((r, i) => '<div class="item"><div><b>' + esc(r[0]) + '</b> <small>捕获 ' + r[1] + '~' + r[2] + '%' + (r[4] ? ' · 对' + esc(r[4]) + ' +' + r[5] + '%' : '') + '</small></div><button class="btn btn-sm btn-primary" onclick="buyBall(' + i + ')">' + r[3] + ' 金币</button></div>').join('');
  const sh = DATA.SHIELDS.map((r, i) => '<div class="item"><div><b>' + esc(r[0]) + '</b> <small>受到伤害 ' + r[1] + '~' + r[2] + '% · 持有 ' + p.shields[i] + ' 个</small></div><button class="btn btn-sm btn-primary" onclick="onBuyShield(' + i + ')">' + r[3] + ' 金币/个</button></div>').join('');
  return '<div class="panel" style="margin-bottom:12px"><div class="row" style="justify-content:space-between"><b class="acc">🛒 商店</b><div class="row"><span class="gold">💰 ' + p.gold + ' 金币</span><button class="btn btn-sm" onclick="backMain()">← 返回</button></div></div></div>' +
    '<div class="layout2">' +
    '<div class="panel"><h3>⚔️ 装备商店</h3><div class="list">' + eq + '</div>' +
    '<div class="hr"></div><h3>🎒 我的背包（' + p.inventory.length + '/' + INV_CAP[p.stage] + '）</h3><div class="list">' + inv + '</div>' +
    '<div class="hr"></div><h3>🛡️ 已装备（' + p.equipment.length + '/3）</h3><div class="list">' + equipped + '</div></div>' +
    '<div class="panel"><h3>⚡ 能量球</h3><div class="list">' + eb + '</div><div class="sec-title">我的能量球（' + p.energyBalls.length + '/50，当前：' + (p.activeBall ? esc(p.activeBall.name) + ' 剩 ' + p.ballLeft + ' 场' : '无') + '）</div><div class="list">' + myEb + '</div>' +
    '<div class="hr"></div><h3>🎯 精灵球</h3><div class="list">' + pb + '</div><div class="muted">拥有 ' + p.pokeBalls.length + '/100 个</div>' +
    '<div class="hr"></div><h3>🛡️ 盾牌</h3><div class="list">' + sh + '</div>' +
    '<div class="hr"></div><h3>🤖 AI 训练</h3><div class="row"><button class="btn btn-sm" onclick="aiTrain(1)">基础训练 200（防御+5）</button><button class="btn btn-sm" onclick="aiTrain(2)">进阶训练 300（攻击+10）</button><button class="btn btn-sm" onclick="aiTrain(3)">精英训练 400（HP+50）</button><button class="btn btn-sm" onclick="aiTrain(4)">属性训练 500（学技能）</button></div>' +
    '<div class="sec-title">快速战斗</div><div class="row"><button class="btn btn-sm" onclick="speedBattle()">⚡ 倍速战斗 ' + (50 * p.level) + ' 金币</button><button class="btn btn-sm" onclick="skipBattle()">⏩ 跳过战斗 ' + (100 * p.level) + ' 金币</button></div>' +
    '<div class="hr"></div><h3>💎 宝石商人</h3><div class="muted">普通 ' + p.gems.normal + ' · 中等 ' + p.gems.medium + ' · 高级 ' + p.gems.high + ' · 稀有 ' + p.gems.rare + '</div>' +
    '<div class="row" style="margin-top:6px"><button class="btn btn-sm" onclick="exchangeGem(\'normal\')">兑换普通 10</button><button class="btn btn-sm" onclick="exchangeGem(\'medium\')">兑换中等 50</button><button class="btn btn-sm" onclick="exchangeGem(\'high\')">兑换高级 100</button><button class="btn btn-sm" onclick="exchangeGem(\'rare\')">兑换稀有 500</button></div>' +
    '<div class="row" style="margin-top:6px"><button class="btn btn-sm" onclick="onBuyGem(\'normal\')">买普通 10/颗</button><button class="btn btn-sm" onclick="onBuyGem(\'medium\')">买中等 50/颗</button><button class="btn btn-sm" onclick="onBuyGem(\'high\')">买高级 100/颗</button><button class="btn btn-sm" onclick="onBuyGem(\'rare\')">买稀有 500/颗</button></div>' +
    '</div></div><div class="panel" style="margin-top:12px"><div class="sec-title">商店日志</div><div class="log" style="max-height:120px">' + logHtml(8) + '</div></div>';
}
function onBuyShield(i) { const n = prompt('购买数量（单个 ' + DATA.SHIELDS[i][3] + ' 金币）：', '1'); if (n === null) return; buyShield(i, parseInt(n, 10) || 0); }
function onBuyGem(type) { const n = prompt('购买数量（' + GEM_NAME[type] + ' ' + GEM_PRICE[type] + ' 金币/颗）：', '1'); if (n === null) return; buyGem(type, parseInt(n, 10) || 1); }

// ================= 状态 =================
function viewStatus() {
  const p = curPet();
  const amh = actualMaxHp(p);
  const skillList = p.skills.map(s => '<div class="item"><div><b>' + esc(s.name) + '</b> <small>' + esc(s.desc) + ' · 威力 ' + s.dmg + ' · MP ' + s.mp + (s.el ? ' · ' + s.el : '') + (s.cd ? ' · 冷却 ' + s.cd : '') + '</small></div></div>').join('');
  return '<div class="panel" style="margin-bottom:12px"><div class="row" style="justify-content:space-between"><b class="acc">📊 宠物状态</b><button class="btn btn-sm" onclick="backMain()">← 返回</button></div></div>' +
    '<div class="layout2"><div class="panel"><h3 class="status-head">' + petArt(p, 76) + '<span>' + esc(p.evoName || p.name) + ' ' + typeTag(p.type) + ' <small class="muted">Lv.' + p.level + '</small></span></h3>' +
    '<div class="muted">阶段：' + esc(p.stage) + ' · 特性：' + esc(p.ability || '—') + ' · 最佳时段：' + slotName(p.bestSlot) + '（' + (isBestTime(p) ? '现在是最佳时间！' : '现在不是') + '）</div>' +
    '<div class="hr"></div><table style="width:100%;font-size:14px"><tr><td>HP</td><td>' + p.hp + ' / ' + amh + '</td><td>MP</td><td>' + p.mp + ' / ' + p.maxMp + '</td></tr>' +
    '<tr><td>攻击(实际)</td><td>' + actualAtk(p) + '（基础 ' + p.baseAttack + '）</td><td>防御(实际)</td><td>' + actualDef(p) + '（基础 ' + p.defense + '）</td></tr>' +
    '<tr><td>经验</td><td>' + p.exp + ' / ' + p.expNext + '</td><td>金币</td><td class="gold">' + p.gold + '</td></tr>' +
    '<tr><td>体力</td><td>' + p.stamina + '/100</td><td>捕获数</td><td>' + p.catchCount + '（仓库 ' + (p.captured || []).length + '）</td></tr>' +
    '<tr><td>种族值</td><td>HP ' + p.baseHp + ' / 攻 ' + p.baseAtk + ' / 防 ' + p.baseDef + '</td><td>速度</td><td>' + p.speed + '</td></tr></table>' +
    '<div class="hr"></div><div class="sec-title">技能（' + p.skills.length + ' / 学习器上限 ' + TM_CAP[p.stage] + '）</div><div class="list">' + skillList + '</div></div>' +
    '<div class="panel"><h3>⚙️ 装备（' + p.equipment.length + '/3）</h3><div class="list">' + (p.equipment.length ? p.equipment.map((e, i) => '<div class="item"><div><b>' + esc(e.name) + '</b> <small>' + esc(e.type) + ' 攻+' + e.atk + ' 防+' + e.def + ' HP+' + e.hp + '</small></div><button class="btn btn-sm" onclick="unequipSlot(' + i + ')">卸下</button></div>').join('') : '<span class="muted">没有装备</span>') + '</div>' +
    '<div class="sec-title">🎒 背包（' + p.inventory.length + '/' + INV_CAP[p.stage] + '）</div><div class="list">' + (p.inventory.length ? p.inventory.map((e, i) => '<div class="item"><div><b>' + esc(e.name) + '</b> <small>攻+' + e.atk + ' 防+' + e.def + ' HP+' + e.hp + '</small></div><button class="btn btn-sm btn-primary" onclick="equipFromInv(' + i + ')">装备</button></div>').join('') : '<span class="muted">背包为空</span>') + '</div>' +
    '<div class="sec-title">⚡ 能量球（' + p.energyBalls.length + '/50）</div><div class="list">' + (p.energyBalls.length ? p.energyBalls.map((b, i) => '<div class="item"><div><b>' + esc(b.name) + '</b> <small>' + esc(b.desc) + '</small></div><button class="btn btn-sm btn-primary" onclick="useEnergy(' + i + ')">激活</button></div>').join('') : '<span class="muted">没有能量球</span>') + '</div>' +
    '<div class="sec-title">🎯 精灵球（' + p.pokeBalls.length + '/100）</div><div class="muted">' + (p.pokeBalls.length ? p.pokeBalls.map(b => esc(b.name) + '×1').join('、') : '没有精灵球') + '</div>' +
    '<div class="sec-title">🛡️ 盾牌</div><div class="muted">' + DATA.SHIELDS.map((sh, i) => sh[0] + ' ×' + p.shields[i]).join('、') + '</div>' +
    '<div class="sec-title">💎 宝石</div><div class="muted">普通 ' + p.gems.normal + ' · 中等 ' + p.gems.medium + ' · 高级 ' + p.gems.high + ' · 稀有 ' + p.gems.rare + '</div></div></div>';
}

// ================= 成就 / 任务 =================
function viewAch() {
  const unlocked = DATA.ACHIEVEMENTS.filter(a => G.ach && G.ach[a[0]] && G.ach[a[0]].unlocked).length;
  const grid = DATA.ACHIEVEMENTS.map(a => {
    const st = (G.ach && G.ach[a[0]]) || { progress: 0, unlocked: false };
    return '<div class="ach ' + (st.unlocked ? 'unlocked' : '') + '"><div class="t">' + (st.unlocked ? '🏆 ' : '') + esc(a[1]) + '</div><div class="d">' + esc(a[2]) + '</div><div class="d">进度 ' + st.progress + ' / ' + a[3] + '</div></div>';
  }).join('');
  return '<div class="panel" style="margin-bottom:12px"><div class="row" style="justify-content:space-between"><b class="acc">🏆 成就（' + unlocked + '/' + DATA.ACHIEVEMENTS.length + '）</b><button class="btn btn-sm" onclick="backMain()">← 返回</button></div></div><div class="panel"><div class="ach-grid">' + grid + '</div></div>';
}

// ================= 图鉴 / 徽章 =================
function menuDex() { G.view = 'pokedex'; render(); }
function menuBadges() { G.view = 'badges'; render(); }
function dexSetFilter(t) { G.dexFilter = t; render(); }
function dexSearch() {
  const el = document.getElementById('dex-search');
  G.dexSearch = el ? el.value.trim() : '';
  render();
}
function dexDetail(i) { G.dexSel = i; G.view = 'dexdetail'; render(); Sfx.play('page'); }
function dexBack() { G.view = 'pokedex'; render(); }

function viewPokedex() {
  const seen = G.dex ? Object.keys(G.dex.seen).length : 0;
  const caught = G.dex ? Object.keys(G.dex.caught).length : 0;
  const types = ['ALL'].concat(Object.keys(DATA.TYPES));
  const tabs = types.map(t => '<button class="btn btn-sm ' + (G.dexFilter === t ? 'btn-primary' : '') + '" onclick="dexSetFilter(\'' + t + '\')">' + (t === 'ALL' ? '全部' : t) + '</button>').join('');
  const q = (G.dexSearch || '').toLowerCase();
  let count = 0;
  const cards = PET_DATA.map((r, i) => {
    const st = dexStatus(r[0]);
    if (G.dexFilter !== 'ALL' && r[1] !== G.dexFilter) return '';
    if (q && !r[0].toLowerCase().includes(q) && !r[1].toLowerCase().includes(q)) return '';
    count++;
    const cls = st === 2 ? 'caught' : st === 1 ? 'seen' : 'unknown';
    return '<div class="dex-card ' + cls + '" onclick="dexDetail(' + i + ')">' +
      '<div class="dex-art">' + (st ? petArt({ name: r[0], type: r[1] }, 88) : '<span class="dex-unknown">?</span>') + '</div>' +
      '<div class="dex-name">' + (st ? esc(r[0]) : '？？？') + '</div>' +
      '<div class="dex-meta"><span class="tag">' + esc(r[1]) + '</span> ' + (r[2] ? '<span class="tag">' + esc(r[2]) + '</span>' : '') + '</div>' +
      '<div class="dex-status">' + (st === 2 ? '✅ 已捕获' : st === 1 ? '👁 已见过' : '🔒 未发现') + '</div></div>';
  }).join('');
  return '<div class="panel" style="margin-bottom:12px"><div class="row" style="justify-content:space-between"><b class="acc">📖 幻兽图鉴（见过 ' + seen + '/' + PET_DATA.length + ' · 捕获 ' + caught + '/' + PET_DATA.length + '）</b><button class="btn btn-sm" onclick="backMain()">← 返回</button></div>' +
    '<div class="row" style="margin-top:8px">' + tabs + '</div>' +
    '<div class="form-row" style="margin-top:10px"><input id="dex-search" type="text" placeholder="搜索宠物名/属性，回车搜索" value="' + esc(G.dexSearch || '') + '" onkeydown="if(event.key===\'Enter\')dexSearch()"><button class="btn btn-sm" onclick="dexSearch()">搜索</button></div></div>' +
    '<div class="panel"><p class="muted">共 ' + count + ' 只 · 点击卡片查看详情。战斗中遇见的幻兽会标记为“已见过”，成功捕获后变为“已捕获”。</p><div class="dex-grid">' + (cards || '<p class="muted">没有符合条件的幻兽</p>') + '</div></div>';
}

function viewDexDetail() {
  const i = G.dexSel;
  const r = PET_DATA[i];
  if (!r) { G.view = 'pokedex'; return viewPokedex(); }
  const st = dexStatus(r[0]);
  const chain = DATA.EVOLUTIONS.find(c => c.includes(i));
  let chainHtml = '<span class="muted">该幻兽暂无进化链</span>';
  if (r[0] === '伊布') {
    chainHtml = Object.keys(DATA.EEVEE_FORMS).map(t => petArt({ name: PET_DATA[DATA.EEVEE_FORMS[t]][0], type: t }, 64)).join('<span class="muted">→</span>');
  } else if (chain) {
    chainHtml = chain.map((idx, k) => (k ? '<span class="muted">→</span>' : '') + petArt({ name: PET_DATA[idx][0], type: PET_DATA[idx][1] }, 64)).join('');
  }
  const stats = [['HP', r[3]], ['攻击', r[4]], ['防御', r[5]], ['特攻', r[6]], ['特防', r[7]], ['速度', r[8]]];
  const max = Math.max.apply(null, stats.map(s => s[1]));
  const bars = stats.map(s => '<div class="row" style="justify-content:space-between"><span style="width:52px">' + s[0] + '</span><div style="flex:1">' + bar(s[1], max, 'exp') + '</div><b style="width:40px;text-align:right">' + s[1] + '</b></div>').join('');
  const skills = DATA.SKILLS.filter(s => s[5] === r[1] || ((DATA.INIT_SKILLS[r[1]] || []).includes(s[0]))).slice(0, 8).map(s => '<span class="tag">' + esc(s[1]) + '</span>').join(' ');
  return '<div class="panel" style="max-width:760px;margin:16px auto"><div class="row" style="justify-content:space-between"><b class="acc">📖 图鉴详情 #' + (i + 1) + '</b><button class="btn btn-sm" onclick="dexBack()">← 返回图鉴</button></div>' +
    '<div class="dex-detail-head">' + (st ? petArt({ name: r[0], type: r[1] }, 130) : '<span class="dex-unknown big">?</span>') +
    '<div><h2>' + (st ? esc(r[0]) : '？？？') + '</h2><div class="row" style="margin:6px 0">' + typeTag(r[1]) + (r[2] ? typeTag(r[2]) : '') + '</div>' +
    '<div class="muted">特性：' + esc(r[9] || '—') + ' · ' + (st === 2 ? '✅ 已捕获' : st === 1 ? '👁 已见过' : '🔒 未发现') + '</div></div></div>' +
    '<div class="hr"></div><div class="layout2"><div><div class="sec-title">种族值</div>' + bars + '</div>' +
    '<div><div class="sec-title">进化链</div><div class="dex-chain">' + chainHtml + '</div><div class="sec-title">可能技能</div><div class="row">' + (skills || '<span class="muted">暂无</span>') + '</div></div></div></div>';
}

function viewBadges() {
  const names = Object.keys(G.badges || {});
  const all = DATA.MISSIONS.filter(m => m[8]).map(m => m[8]);
  const got = names.length;
  const grid = all.map(n => {
    const has = !!(G.badges && G.badges[n]);
    return '<div class="badge-card ' + (has ? 'got' : '') + '"><div class="badge-icon">' + (has ? '🏅' : '🔒') + '</div><b>' + esc(n) + '</b><div class="muted">' + (has ? esc(G.badges[n].desc || '') : '尚未获得') + '</div></div>';
  }).join('');
  return '<div class="panel" style="margin-bottom:12px"><div class="row" style="justify-content:space-between"><b class="acc">🏅 徽章收藏柜（' + got + '/' + all.length + '）</b><button class="btn btn-sm" onclick="backMain()">← 返回</button></div></div>' +
    '<div class="panel"><p class="muted">完成主线任务可获得徽章，徽章会永久记录在存档中。</p><div class="badge-grid">' + grid + '</div></div>';
}

function viewMissions() {
  let html = '<div class="panel" style="margin-bottom:12px"><div class="row" style="justify-content:space-between"><b class="acc">📜 任务日志（完成 ' + G.completedCount + '/22）</b><button class="btn btn-sm" onclick="backMain()">← 返回</button></div></div>';
  DATA.CHAPTERS.forEach(ch => {
    html += '<div class="panel" style="margin-bottom:10px"><h4>' + esc(ch[0]) + '</h4>';
    DATA.MISSIONS.filter(d => d[0] >= ch[1] && d[0] <= ch[2]).forEach(d => {
      const st = missionState(d[0]) || { status: 0, progress: 0 };
      const label = st.status === 3 ? '已完成' : st.status === 2 ? '进行中' : st.status === 1 ? '可接取' : '未解锁';
      html += '<div class="mission ' + (st.status === 3 ? 'done' : st.status === 2 ? 'cur' : '') + '"><span class="name">' + d[0] + '. ' + esc(d[1]) + '</span> <span class="tag">' + label + '</span> <span class="tag">Lv.' + d[3] + '</span> <span class="muted">' + esc(d[9]) + '</span><br>' +
        '<small>' + esc(d[12]) + ' · 进度 ' + st.progress + '/' + d[5] + ' · 奖励 ' + d[6] + ' 经验 / ' + d[7] + ' 金币' + (d[8] ? ' / ' + esc(d[8]) : '') + '</small>' +
        (st.status === 2 ? '<br><small class="muted">剧情：' + esc(d[13]).replace(/\n/g, ' ') + '</small>' : '') + '</div>';
    });
    html += '</div>';
  });
  return html;
}

// ================= 娱乐场 =================
function viewArcade() {
  const mg = GLOBAL.games || { date: '', count: 0 };
  const used = mg.date === todayStr() ? mg.count : 0;
  return '<div class="panel" style="margin-bottom:12px"><div class="row" style="justify-content:space-between"><b class="acc">🎪 娱乐场 v1.0.4</b><div class="row"><span class="gold">💰 ' + curPet().gold + ' 金币</span><button class="btn btn-sm" onclick="backMain()">← 返回</button></div></div></div>' +
    '<div class="layout2"><div class="panel"><h3>🎪 小游戏</h3><div class="list">' +
    '<div class="item"><div><b>🧸 抓娃娃机</b> <small>10 金币/次 · 随机金币/能量球/精灵球/拼图碎片（集 5 换大师球）</small></div><button class="btn btn-sm btn-primary" onclick="clawMachine()">开始</button></div>' +
    '<div class="item"><div><b>🎲 骰子大作战</b> <small>自定下注（≥10），双方各掷 2 颗骰子比大小</small></div><button class="btn btn-sm btn-primary" onclick="onDice()">开始</button></div>' +
    '<div class="item"><div><b>🃏 记忆翻牌</b> <small>免费，今日剩余 ' + (3 - used) + '/3 次 · 4×4 配对 8 对，15 步内完成得 100 经验</small></div><button class="btn btn-sm btn-primary" onclick="startMemory()">开始</button></div>' +
    '<div class="item"><div><b>⏱️ 速度挑战</b> <small>20 金币/次 · 出现「现在！」后立刻点击，越快经验越多（&lt;0.2s 得 100 经验）</small></div><button class="btn btn-sm btn-primary" onclick="startSpeed()">开始</button></div>' +
    '<div class="item"><div><b>🎡 命运轮盘</b> <small>5 金币/次 · 随机装备/回满/能量球/精灵球/经验/金币</small></div><button class="btn btn-sm btn-primary" onclick="fortuneWheel()">开始</button></div>' +
    '</div></div><div class="panel"><div class="sec-title">📜 娱乐场日志</div><div class="log" style="max-height:320px">' + logHtml(14) + '</div></div></div>';
}
function onDice() {
  const bet = prompt('下注金币（10 ~ ' + curPet().gold + '）：', '10');
  if (bet === null) return;
  diceBattle(parseInt(bet, 10) || 0);
}
function viewMemory() {
  const m = G.memory;
  if (!m) { G.view = 'arcade'; return viewArcade(); }
  const cards = m.deck.map((c, i) => {
    const show = c.open || c.done;
    return '<div class="mem-card ' + (c.done ? 'done' : c.open ? 'open' : '') + '" onclick="memoryFlip(' + i + ')">' + (show ? c.icon : '❓') + '</div>';
  }).join('');
  return '<div class="panel" style="max-width:560px;margin:20px auto;text-align:center"><div class="row" style="justify-content:space-between"><b class="acc">🃏 记忆翻牌</b><button class="btn btn-sm" onclick="G.view=\'arcade\';G.memory=null;render()">← 返回</button></div>' +
    '<div class="muted" style="margin-top:8px">步数 ' + m.moves + '/15 · 已配对 ' + m.matched + '/8 · ' + (m.over ? '本局结束' : '进行中') + '</div>' +
    '<div class="mem-grid">' + cards + '</div>' +
    '<div class="row" style="justify-content:center"><button class="btn btn-primary" onclick="startMemory()">再来一局</button></div>' +
    '<div class="log" style="max-height:100px;margin-top:10px;text-align:left">' + logHtml(6) + '</div></div>';
}
function viewSpeed() {
  const s = G.speed || { state: 'idle' };
  let msg = '点击「开始挑战」后等待信号', btn = '开始挑战（20 金币）', fn = 'startSpeed()';
  if (s.state === 'wait') { msg = '⏳ 准备……不要提前点击！'; btn = '等待「现在！」'; fn = 'speedClick()'; }
  else if (s.state === 'go') { msg = '🔥 现在！立刻点击！'; btn = '现在！'; fn = 'speedClick()'; }
  else if (s.state === 'done') { msg = s.early ? '❌ 太早了，挑战失败' : ('⏱️ 反应 ' + s.ms + 'ms，获得 ' + s.exp + ' 经验'); btn = '再来一次（20 金币）'; fn = 'startSpeed()'; }
  return '<div class="panel" style="max-width:520px;margin:20px auto;text-align:center"><div class="row" style="justify-content:space-between"><b class="acc">⏱️ 速度挑战</b><button class="btn btn-sm" onclick="G.view=\'arcade\';G.speed=null;render()">← 返回</button></div>' +
    '<p style="font-size:20px;margin:18px 0">' + msg + '</p>' +
    '<button class="btn btn-primary" style="font-size:18px;padding:14px 36px" onclick="' + fn + '">' + btn + '</button>' +
    '<p class="muted" style="margin-top:10px">20 金币/次 · 反应越快奖励越高：&lt;0.2s 100 经验、&lt;0.3s 50、&lt;0.5s 30、其它 10</p></div>';
}

// ================= 个人中心 =================
function viewPersonal() {
  const p = curPet();
  const team = G.player.pets.map((m, i) => '<div class="item"><div class="team-pet">' + petIcon(m, 46) + '<div><b>' + (i === G.player.currentPetIndex ? '★ ' : '') + esc(m.evoName || m.name) + '</b> ' + typeTag(m.type) + ' <small>Lv.' + m.level + ' · HP ' + m.hp + '/' + actualMaxHp(m) + ' · MP ' + m.mp + '/' + m.maxMp + '</small></div></div>' +
    (i === G.player.currentPetIndex ? '<span class="tag">出战中</span>' : '<button class="btn btn-sm btn-primary" onclick="switchPet(' + i + ')">出战</button>') + '</div>').join('');
  const cap = p.captured || [];
  const wh = cap.length ? cap.map((c, i) => '<div class="item"><div class="team-pet">' + petIcon(c, 42) + '<div><b>' + esc(c.name) + '</b> <small>' + esc(c.type) + ' Lv.' + c.level + '</small></div></div><button class="btn btn-sm btn-primary" onclick="warehouseToTeam(' + i + ')">加入队伍</button></div>').join('') : '<span class="muted">收集仓库是空的（捕获时队伍满员才会存入）</span>';
  return '<div class="panel" style="margin-bottom:12px"><div class="row" style="justify-content:space-between"><b class="acc">👤 个人中心</b><button class="btn btn-sm" onclick="backMain()">← 返回</button></div></div>' +
    '<div class="layout2"><div class="panel"><h3>🐾 我的宠物（' + G.player.pets.length + '/300）</h3><div class="list" style="max-height:360px;overflow:auto">' + team + '</div></div>' +
    '<div class="panel"><h3>📚 技能学习器</h3><div class="form-row"><input id="tm-name" type="text" placeholder="输入技能名，如 地震" style="flex:1"><button class="btn btn-primary" onclick="onLearnTM()">学习</button></div>' +
    '<div class="muted">当前可学上限 ' + TM_CAP[p.stage] + ' 个（已学 ' + p.skills.length + '）。可用技能名见游戏说明/图鉴，例如：日光束、喷射火焰、十万伏特、龙爪、精神强念、地震、近身战、空气斩。</div>' +
    '<div class="hr"></div><h3>💎 宝石</h3><div class="muted">普通 ' + p.gems.normal + ' · 中等 ' + p.gems.medium + ' · 高级 ' + p.gems.high + ' · 稀有 ' + p.gems.rare + ' · 体力 ' + p.stamina + '/100</div>' +
    '<div class="row" style="margin-top:6px"><button class="btn btn-sm" onclick="mineGem(1)">⛏️ 挖掘 1 次（5 体力）</button><button class="btn btn-sm" onclick="mineGem(10)">⛏️ 挖掘 10 次（50 体力）</button></div>' +
    '<div class="row" style="margin-top:6px"><button class="btn btn-sm" onclick="exchangeGem(\'normal\')">兑换普通 10</button><button class="btn btn-sm" onclick="exchangeGem(\'medium\')">兑换中等 50</button><button class="btn btn-sm" onclick="exchangeGem(\'high\')">兑换高级 100</button><button class="btn btn-sm" onclick="exchangeGem(\'rare\')">兑换稀有 500</button></div>' +
    '<div class="hr"></div><h3>📦 收集仓库（' + cap.length + '）</h3><div class="list">' + wh + '</div></div></div>';
}
function onLearnTM() {
  const v = document.getElementById('tm-name').value;
  learnSkillTM(v);
}

// ================= 探索 =================
function viewExplore() {
  const p = curPet();
  const list = DATA.LOCATIONS.map((l, i) => '<div class="item loc-item"><div class="loc-thumb">' + sceneArt(l[0], i) + '</div><div><b>' + esc(l[0]) + '</b> <small>' + esc(l[1]) + ' · Lv.' + l[3] + '~' + l[4] + ' · BOSS 概率 ' + l[5] + '%</small><br><small class="muted">出没属性：' + esc(l[2].join(' / ')) + '</small></div><button class="btn btn-sm btn-primary" onclick="doExplore(' + i + ')">出发</button></div>').join('');
  return '<div class="panel" style="margin-bottom:12px"><div class="row" style="justify-content:space-between"><b class="acc">🗺️ 无尽模式 · 选择探索地点</b><div class="row"><span class="muted">当前 Lv.' + p.level + ' · 已探索 ' + G.explored.length + ' 个地点</span><button class="btn btn-sm" onclick="backMain()">← 返回</button></div></div></div>' +
    '<div class="panel"><div class="list" style="max-height:520px;overflow:auto">' + list + '</div></div>';
}
function doExplore(idx) { exploreLocation(idx); }

// ================= 精灵大赛 =================
function viewContest() {
  const p = curPet();
  return '<div class="panel" style="margin-bottom:12px"><div class="row" style="justify-content:space-between"><b class="acc">🏟️ 精灵大赛</b><button class="btn btn-sm" onclick="backMain()">← 返回</button></div></div>' +
    '<div class="contest-banner">' + sceneArt('精灵大赛赛场', 'contest') + '<div class="contest-hero">' + petArt(p, 120) + '</div><div class="contest-caption">冠军之路 · 10 关</div></div>' +
    '<div class="panel" style="margin-top:12px"><p>共 10 关，对手等级逐关 +1，属性按 12 属性轮转；每胜一关奖金翻倍（HP+20、MP 回复）；10 关全胜成为冠军并获「冠军奖章」装备。</p>' +
    '<div class="row" style="margin-top:10px"><button class="btn btn-primary" onclick="startContest(100)">普通赛（入场 100 金币，初始奖金 1）</button>' +
    '<button class="btn btn-gold" onclick="startContest(200)">挑战赛（入场 200 金币，初始奖金 4）</button></div>' +
    '<p class="muted" style="margin-top:12px">当前宠物：' + esc(p.name) + ' Lv.' + p.level + ' · 金币 ' + p.gold + '</p></div>';
}

// ================= 帮助 / 制作 / 统计 =================
function viewHelp() {
  let h = '<div class="panel" style="margin-bottom:12px"><div class="row" style="justify-content:space-between"><b class="acc">📘 游戏说明</b><div class="row"><a class="btn btn-sm" href="../index.html">🌐 返回官网</a><button class="btn btn-sm" onclick="backMain()">← 返回</button></div></div></div><div class="panel help-list">';
  HELP_TEXT.forEach(([title, lines]) => {
    h += '<h4>' + esc(title) + '</h4><ul>' + lines.map(l => '<li>' + esc(l) + '</li>').join('') + '</ul>';
  });
  return h + '</div>';
}
function viewCredits() {
  let rows = CREDITS_TEXT.map(c => '<tr><td style="width:120px" class="muted">' + esc(c[0]) + '</td><td>' + esc(c[1]) + '</td></tr>').join('');
  return '<div class="panel" style="max-width:520px;margin:24px auto;text-align:center"><h2>制 作 人 员 表</h2><p class="muted">幻兽纪元 v1.0.4 网页版</p>' +
    '<table style="margin:14px auto;text-align:left">' + rows + '</table><p class="muted">2026 实力之超神 · 幻兽纪元</p><button class="btn" onclick="backMain()">返回主菜单</button></div>';
}
function viewStats() {
  const pl = G.player, p = curPet();
  const win = pl.totalBattles > 0 ? (pl.battlesWon * 100 / pl.totalBattles).toFixed(1) : '0.0';
  let gold = 0; const pets = pl.pets;
  pets.forEach(m => gold += m.gold);
  const unlocked = DATA.ACHIEVEMENTS.filter(a => G.ach && G.ach[a[0]] && G.ach[a[0]].unlocked).length;
  return '<div class="panel" style="max-width:560px;margin:24px auto"><div class="row" style="justify-content:space-between"><h3>📈 战斗统计</h3><button class="btn btn-sm" onclick="backMain()">← 返回</button></div>' +
    '<table style="width:100%"><tr><td class="muted">总战斗场次</td><td>' + pl.totalBattles + '</td></tr>' +
    '<tr><td class="muted">胜利场次</td><td>' + pl.battlesWon + '</td></tr>' +
    '<tr><td class="muted">BOSS 击败</td><td>' + pl.bossesDefeated + '</td></tr>' +
    '<tr><td class="muted">当前连胜</td><td>' + pl.consecutiveWins + '</td></tr>' +
    '<tr><td class="muted">胜率</td><td>' + win + '%</td></tr>' +
    '<tr><td class="muted">宠物收集</td><td>' + pl.pets.length + '/300</td></tr>' +
    '<tr><td class="muted">全队金币</td><td class="gold">' + gold + '</td></tr>' +
    '<tr><td class="muted">主线任务</td><td>' + G.completedCount + '/22</td></tr>' +
    '<tr><td class="muted">解锁成就</td><td>' + unlocked + '/' + DATA.ACHIEVEMENTS.length + '</td></tr>' +
    '<tr><td class="muted">最高等级</td><td>' + p.level + '</td></tr></table></div>';
}

// ================= 联机大厅（本地对战） =================
function viewDuelSetup() {
  const p = curPet();
  const others = G.player.pets.map((m, i) => i === G.player.currentPetIndex ? '' : '<button class="btn btn-sm" onclick="G.duelSel=' + i + ';render()">' + (G.duelSel === i ? '✓ ' : '') + esc(m.name) + ' Lv.' + m.level + '</button>').join('');
  return '<div class="panel" style="margin-bottom:12px"><div class="row" style="justify-content:space-between"><b class="acc">🤝 联机大厅 · 本地双人对战</b><button class="btn btn-sm" onclick="backMain()">← 返回</button></div></div>' +
    '<div class="panel"><p>原版为局域网 TCP 25566 联机；网页版提供<b>本地双人对战</b>（同一设备轮流操作两个宠物），规则一致：技能 / 必杀技（1 稀有宝石）/ 盾牌 / 赌注金币结算。</p>' +
    '<div class="muted">我方（先手）：' + esc(p.name) + ' Lv.' + p.level + ' · HP ' + p.hp + '/' + actualMaxHp(p) + '</div>' +
    '<div class="sec-title">选择对手（队伍中另一只宠物）</div><div class="row">' + (others || '<span class="muted">队伍里没有其他宠物，先去捕捉一只吧</span>') + '</div>' +
    '<div class="form-row" style="margin-top:10px"><label>赌注金币</label><input id="duel-bet" type="number" value="0" min="0" max="' + p.gold + '" style="width:120px"></div>' +
    '<button class="btn btn-primary" onclick="onStartDuel()">开始对战</button></div>';
}
function onStartDuel() {
  const bet = parseInt(document.getElementById('duel-bet').value, 10) || 0;
  if (G.duelSel === undefined || G.duelSel === null) { alert('请先选择对手'); return; }
  startDuel(G.duelSel, bet);
}
function viewDuel() {
  const d = G.duel;
  if (!d) { G.view = 'main'; return viewMain(); }
  const att = d.turn === 1 ? d.p1 : d.p2;
  const skills = att.skills.map((sk, i) => '<button class="btn skill-btn" ' + (att.mp < sk.mp ? 'disabled' : '') + ' onclick="duelAct(\'skill\',' + i + ')"><b>' + esc(sk.name) + '</b><small>威力 ' + sk.dmg + ' · MP ' + sk.mp + (sk.el ? ' · ' + sk.el : '') + '</small></button>').join('');
  const shieldBtns = DATA.SHIELDS.map((sh, i) => '<button class="btn btn-sm" ' + (att.shields[i] <= 0 ? 'disabled' : '') + ' onclick="duelShield(' + i + ')">' + esc(sh[0]) + ' ×' + att.shields[i] + '</button>').join('');
  return '<div class="panel" style="margin-bottom:12px"><div class="row" style="justify-content:space-between"><b class="acc">🤝 本地双人对战 · 赌注 ' + d.bet + ' 金币</b><button class="btn btn-sm btn-danger" onclick="duelAct(\'forfeit\')">🏳️ 认输</button></div></div>' +
    '<div class="battle-top" style="margin-bottom:12px">' +
    '<div class="panel"><b>' + esc(d.p1.name) + '</b> ' + (d.turn === 1 ? '<span class="tag gold">行动中</span>' : '') + bar(d.p1.hp, actualMaxHp(d.p1), 'hp') + '<div class="muted">HP ' + d.p1.hp + '/' + actualMaxHp(d.p1) + ' · MP ' + d.p1.mp + '/' + d.p1.maxMp + '</div></div>' +
    '<div class="panel"><b>' + esc(d.p2.name) + '</b> ' + (d.turn === 2 ? '<span class="tag gold">行动中</span>' : '') + bar(d.p2.hp, actualMaxHp(d.p2), 'hp') + '<div class="muted">HP ' + d.p2.hp + '/' + actualMaxHp(d.p2) + ' · MP ' + d.p2.mp + '/' + d.p2.maxMp + '</div></div></div>' +
    '<div class="layout2"><div class="panel"><div class="sec-title">⚔️ ' + esc(att.name) + ' 选择行动</div>' +
    '<div class="row" style="margin-bottom:8px"><button class="btn" onclick="duelAct(\'attack\')">普通攻击</button>' +
    '<button class="btn btn-gold" ' + (att.gems.rare < 1 || d.usedUlt[d.turn] ? 'disabled' : '') + ' onclick="duelAct(\'ult\')">💥 必杀技（稀有宝石 ' + att.gems.rare + '）</button></div>' +
    '<div class="skill-grid">' + skills + '</div>' +
    '<div class="sec-title">🛡️ 盾牌（减少下一次受到的伤害）</div><div class="row">' + shieldBtns + '</div></div>' +
    '<div class="panel"><div class="sec-title">📜 对战日志</div><div class="log" style="max-height:380px">' + logHtml(24) + '</div></div></div>';
}

// 启动
document.addEventListener('DOMContentLoaded', function () { render(); });
window.addEventListener('load', function () { render(); });
