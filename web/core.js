// 《幻兽纪元》HTML 版 —— 核心引擎：宠物 / 任务 / 战斗 / 存档
const H = {
  rnd(n) { return Math.floor(Math.random() * n); },
  clamp(v, a, b) { return Math.max(a, Math.min(b, v)); },
  pick(a) { return a[Math.floor(Math.random() * a.length)]; }
};

const Store = {
  get(k, def) { try { const s = localStorage.getItem(k); return s ? JSON.parse(s) : def; } catch (e) { return def; } },
  set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch (e) { return false; } },
  del(k) { try { localStorage.removeItem(k); } catch (e) {} }
};

const G = {
  view: 'title', player: null, missions: null, missionIndex: 0, completedCount: 0,
  mode: 'story', ach: null, explored: [], currentSave: '', battle: null, contest: null,
  duel: null, logs: [], viewMissions: {}, battleMsg: [], newGame: {},
  dex: { seen: {}, caught: {} }, badges: {}, storyShown: {}, dexFilter: 'ALL', dexSearch: ''
};

let GLOBAL = Store.get('hsy_global', { checkin: { date: '', streak: 0 }, ads: { date: '', count: 0 }, games: { date: '', count: 0 } });
function saveGlobal() { Store.set('hsy_global', GLOBAL); }

function log(msg) {
  G.logs.push(msg);
  if (G.logs.length > 300) G.logs.splice(0, G.logs.length - 300);
}

function todayStr() {
  const d = new Date();
  return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
}

function fmtGold(n) { return '¥' + n; }

// ================= 宠物 =================
function typeInfo(t) { return DATA.TYPES[t] || DATA.FALLBACK_TYPE; }

function makeSkill(idx) {
  const r = DATA.SKILLS[idx];
  return { idx: r[0], name: r[1], desc: r[2], dmg: r[3], mp: r[4], el: r[5], aoe: r[6], cd: r[7], cdLeft: 0 };
}
function addSkill(p, idx) {
  if (p.skills.some(s => s.idx === idx)) return false;
  p.skills.push(makeSkill(idx));
  return true;
}
function initSkills(p) {
  addSkill(p, 0);
  addSkill(p, 68);
  const list = DATA.INIT_SKILLS[p.type] || [63, 64];
  addSkill(p, list[0]);
  addSkill(p, list[1]);
}

function findRace(name) {
  const i = PET_DATA.findIndex(x => x[0] === name);
  return i < 0 ? null : { index: i, race: PET_DATA[i] };
}

function makePet(name, type, starter, id, race) {
  const ti = typeInfo(type);
  if (!race) {
    const found = findRace(name);
    if (found) { race = found.race; if (id === undefined || id < 0) id = found.index; }
  }
  const p = {
    name, type, level: 1, exp: 0, expNext: 50,
    maxHp: 50, hp: 50, maxMp: ti.mp, mp: ti.mp, baseAttack: 50, defense: 50, gold: 0,
    baseHp: 50, baseAtk: 50, baseDef: 50, spAtk: 50, spDef: 50, speed: 50, ability: '',
    skills: [], equipment: [], inventory: [], energyBalls: [], activeBall: null, ballLeft: 0,
    pokeBalls: [], shields: [0, 0, 0, 0, 0, 0], catchCount: 0,
    isStarter: !!starter, petId: id === undefined ? -1 : id, raceIdx: race ? PET_DATA.indexOf(race) : -1, captured: [],
    gems: { normal: 0, medium: 0, high: 0, rare: 0 }, stamina: 100,
    stage: 'BABY', evoName: '', bestSlot: H.rnd(7), usedUltimate: false,
    hasEvolved: false, rockForm: '', manaRegen: 5, totalGold: 0, formed: false
  };
  if (race) {
    p.baseHp = race[3]; p.baseAtk = race[4]; p.baseDef = race[5];
    p.spAtk = race[6]; p.spDef = race[7]; p.speed = race[8]; p.ability = race[9] || '';
    p.maxHp = p.baseHp; p.baseAttack = p.baseAtk; p.defense = p.baseDef; p.hp = p.maxHp;
  }
  initSkills(p);
  return p;
}

function ensurePet(p) {
  if (!p) return p;
  if (!p.skills) p.skills = [];
  if (!p.equipment) p.equipment = [];
  if (!p.inventory) p.inventory = [];
  if (!p.energyBalls) p.energyBalls = [];
  if (!p.pokeBalls) p.pokeBalls = [];
  if (!p.shields || p.shields.length !== 6) p.shields = [0, 0, 0, 0, 0, 0];
  if (!p.gems) p.gems = { normal: 0, medium: 0, high: 0, rare: 0 };
  if (p.totalGold === undefined) p.totalGold = 0;
  if (p.raceIdx === undefined) { const f = findRace(p.name); p.raceIdx = f ? f.index : -1; }
  if (p.petId === undefined) p.petId = p.raceIdx;
  if (!p.captured) p.captured = [];
  return p;
}

function eqSum(p, key) {
  let s = 0;
  for (const e of p.equipment) s += (e[key] || 0);
  return s;
}
function actualAtk(p) {
  let a = p.baseAttack + eqSum(p, 'atk');
  if (p.activeBall && p.ballLeft > 0) a = Math.floor(a * p.activeBall.mult / 100);
  return a;
}
function actualDef(p) { return p.defense + eqSum(p, 'def'); }
function actualMaxHp(p) { return p.maxHp + eqSum(p, 'hp'); }
function curPet() { return G.player.pets[G.player.currentPetIndex]; }

function healPet(p, n) { p.hp = Math.min(p.hp + n, actualMaxHp(p)); }
function fullHeal(p) { p.hp = actualMaxHp(p); p.mp = p.maxMp; }
function restoreMana(p) { p.mp = Math.min(p.mp + p.manaRegen, p.maxMp); }

function addGold(p, n) {
  p.gold += n;
  if (n > 0) p.totalGold += n;
  achSet('rich', Math.max(achProg('rich'), p.totalGold));
  achSet('millionaire', Math.max(achProg('millionaire'), p.totalGold));
}

function learnNextSkill(p) {
  for (let i = 0; i < DATA.SKILLS.length; i++) {
    if (!p.skills.some(s => s.idx === i)) {
      p.skills.push(makeSkill(i));
      achSet('skill_collector', Math.max(achProg('skill_collector'), p.skills.length));
      return DATA.SKILLS[i][1];
    }
  }
  return null;
}

function levelUp(p) {
  p.level++;
  p.maxHp += 25; p.maxMp += 10; p.baseAttack += 3; p.manaRegen += 1; p.defense += 2;
  p.exp -= p.expNext;
  p.expNext = p.level * 60;
  let learned = null;
  if (p.level % 3 === 0) learned = learnNextSkill(p);
  fullHeal(p);
  Sfx.play('levelup');
  log('⬆️ ' + p.name + ' 升到 Lv.' + p.level + (learned ? '，学会了「' + learned + '」' : ''));
  achSet('novice', Math.max(achProg('novice'), p.level));
  achSet('experienced', Math.max(achProg('experienced'), p.level));
  achSet('master', Math.max(achProg('master'), p.level));
}

const STAGE_PREFIX = { BABY: '初级', MIDDLE: '中级', ADVANCED: '高级', ULTIMATE: '究极' };
const EVO_BONUS = {
  MIDDLE: { hp: 50, mp: 20, atk: 10, def: 5 },
  ADVANCED: { hp: 100, mp: 40, atk: 20, def: 10 },
  ULTIMATE: { hp: 200, mp: 80, atk: 40, def: 20 }
};

function evolutionChain(p) {
  const id = p.evoChain !== undefined ? p.evoChain : (p.raceIdx >= 0 ? p.raceIdx : p.petId);
  let chain = DATA.EVOLUTIONS.find(c => c[0] === id);
  if (!chain) chain = DATA.EVOLUTIONS.find(c => c.includes(id));
  return chain || null;
}

function evolveToSpecies(p, idx) {
  const nr = PET_DATA[idx];
  if (!nr) return false;
  const oldIdx = p.raceIdx >= 0 ? p.raceIdx : -1;
  const or = oldIdx >= 0 ? PET_DATA[oldIdx] : null;
  const oldType = p.type;
  const d = (a, b) => (or ? a - b : 0);
  p.name = nr[0];
  p.raceIdx = idx; p.petId = idx;
  p.baseHp += d(nr[3], or ? or[3] : 0);
  p.baseAtk += d(nr[4], or ? or[4] : 0);
  p.baseDef += d(nr[5], or ? or[5] : 0);
  p.spAtk += d(nr[6], or ? or[6] : 0);
  p.spDef += d(nr[7], or ? or[7] : 0);
  p.speed += d(nr[8], or ? or[8] : 0);
  p.maxHp += d(nr[3], or ? or[3] : 0);
  p.baseAttack += d(nr[4], or ? or[4] : 0);
  p.defense += d(nr[5], or ? or[5] : 0);
  p.ability = nr[9] || p.ability;
  if (DATA.TYPES[nr[1]] && nr[1] !== oldType) {
    p.type = nr[1];
    p.maxMp += typeInfo(nr[1]).mp - typeInfo(oldType).mp;
    if (p.maxMp < 10) p.maxMp = 10;
    if (p.mp > p.maxMp) p.mp = p.maxMp;
  }
  dexSee(p.name); dexCatch(p.name);
  return true;
}

function checkEvo(p) {
  const stage = p.level >= 61 ? 'ULTIMATE' : p.level >= 31 ? 'ADVANCED' : p.level >= 16 ? 'MIDDLE' : 'BABY';
  if (stage === p.stage) return;
  p.stage = stage;
  const b = EVO_BONUS[stage];
  if (b) {
    p.maxHp += b.hp; p.maxMp += b.mp; p.baseAttack += b.atk; p.defense += b.def;
  }
  const order = { BABY: 0, MIDDLE: 1, ADVANCED: 2, ULTIMATE: 3 };
  const chain = evolutionChain(p);
  let evolved = false;
  if (chain && chain[0] === 132) {
    if (order[stage] >= 1 && !p.formed) {
      const form = DATA.EEVEE_FORMS[p.type] || 133;
      evolved = evolveToSpecies(p, form);
      p.formed = true;
    }
  } else if (chain && order[stage] >= 1) {
    const target = chain[Math.min(order[stage], chain.length - 1)];
    if (target !== undefined && target !== p.raceIdx) evolved = evolveToSpecies(p, target);
  }
  p.evoName = STAGE_PREFIX[stage] + p.name;
  fullHeal(p);
  learnNextSkill(p); learnNextSkill(p);
  log('✨ ' + p.name + ' 进化到「' + p.evoName + '」' + (evolved ? '（新品种！）' : '阶段') + '！');
  Sfx.play('levelup');
  if (stage === 'ULTIMATE') achAdd('evolution_master', 1);
}

function checkRock(p) {
  if (p.name !== '岩狗狗' || p.type !== '岩' || p.level < 32 || p.hasEvolved) return;
  const h = new Date().getHours();
  if (h >= 17 && h < 19) { p.name = '鬃岩狼人【黄昏形态】'; p.rockForm = 'dusk'; p.baseAttack += 26; p.defense += 16; p.maxHp += 100; }
  else if (h >= 6 && h < 17) { p.name = '鬃岩狼人【白天形态】'; p.rockForm = 'day'; p.baseAttack += 24; p.defense += 18; p.maxHp += 105; }
  else { p.name = '鬃岩狼人【黑夜形态】'; p.rockForm = 'night'; p.baseAttack += 28; p.defense += 14; p.maxHp += 95; }
  p.hasEvolved = true;
  fullHeal(p);
  learnNextSkill(p); learnNextSkill(p);
  log('🐺 岩狗狗在特殊时间进化成了 ' + p.name + '！');
}

function addExp(p, amount) {
  if (!(amount > 0)) return;
  p.exp += amount;
  while (p.exp >= p.expNext) levelUp(p);
  checkEvo(p);
  checkRock(p);
}

// ================= 成就 =================
function initAch() {
  G.ach = {};
  DATA.ACHIEVEMENTS.forEach(a => { G.ach[a[0]] = { progress: 0, unlocked: false }; });
}
function achProg(id) { return (G.ach && G.ach[id]) ? G.ach[id].progress : 0; }
function achInfo(id) { return DATA.ACHIEVEMENTS.find(a => a[0] === id); }
function achSet(id, val) {
  const a = G.ach && G.ach[id];
  if (!a || a.unlocked) return;
  const info = achInfo(id);
  if (!info) return;
  if (val > a.progress) a.progress = val;
  if (a.progress >= info[3]) {
    a.unlocked = true; a.progress = info[3];
    log('🏆 成就解锁：' + info[1] + ' — ' + info[2]);
  }
}
function achAdd(id, n) {
  const a = G.ach && G.ach[id];
  if (!a || a.unlocked) return;
  const info = achInfo(id);
  if (!info) return;
  a.progress = Math.min(info[3], a.progress + (n === undefined ? 1 : n));
  if (a.progress >= info[3]) {
    a.unlocked = true;
    log('🏆 成就解锁：' + info[1] + ' — ' + info[2]);
  }
}

// ================= 图鉴 =================
function dexSee(name) {
  if (!name) return;
  if (!G.dex) G.dex = { seen: {}, caught: {} };
  if (!G.dex.seen[name]) {
    G.dex.seen[name] = Date.now();
    if (DATA.ACHIEVEMENTS.some(a => a[0] === 'pokedex_seen')) {
      achSet('pokedex_seen', Object.keys(G.dex.seen).length);
    }
  }
}
function dexCatch(name) {
  if (!name) return;
  dexSee(name);
  if (!G.dex.caught[name]) {
    G.dex.caught[name] = Date.now();
    achSet('pokedex_caught', Object.keys(G.dex.caught).length);
  }
}
function dexStatus(name) {
  if (!G.dex) return 0;
  if (G.dex.caught[name]) return 2;
  if (G.dex.seen[name]) return 1;
  return 0;
}

// ================= 徽章收藏 =================
function addBadge(name, desc) {
  if (!name) return false;
  if (!G.badges) G.badges = {};
  if (G.badges[name]) return false;
  G.badges[name] = { name, desc: desc || '', at: Date.now() };
  achSet('badge_collector', Object.keys(G.badges).length);
  log('🏅 获得徽章：「' + name + '」');
  return true;
}

// ================= 时间 =================
function timeSlot(hour) {
  for (const t of DATA.TIME_SLOTS) if (hour >= t[1] && hour < t[2]) return t[0];
  return -1;
}
function isBestTime(p) { return timeSlot(new Date().getHours()) === p.bestSlot; }
function slotName(s) { const t = DATA.TIME_SLOTS.find(x => x[0] === s); return t ? t[3] : '普通时段'; }

// ================= 玩家与任务 =================
function newPlayer(name) {
  G.player = { name: name || '训练师', totalBattles: 0, battlesWon: 0, bossesDefeated: 0, consecutiveWins: 0, currentPetIndex: 0, pets: [] };
}
function addPetToTeam(p) {
  if (G.player.pets.length >= 300) return false;
  G.player.pets.push(p);
  achSet('type_master', Math.max(achProg('type_master'), new Set(G.player.pets.map(x => x.type)).size));
  return true;
}

function missionData(id) { return DATA.MISSIONS.find(m => m[0] === id); }
function missionState(id) { return G.missions.find(m => m.id === id); }

function initMissions() {
  G.missions = DATA.MISSIONS.map(m => ({ id: m[0], status: m[0] === 1 ? 1 : 0, progress: 0 }));
  G.missionIndex = 0;
  G.completedCount = 0;
}

function curMission() {
  const st = G.missions.find(m => m.status === 2);
  if (!st) return null;
  return { state: st, data: missionData(st.id) };
}

function updateAvailableMissions(level) {
  for (const st of G.missions) {
    if (st.status !== 0) continue;
    const d = missionData(st.id);
    if (d[4] > 0) { const prev = missionState(d[4]); if (!prev || prev.status !== 3) continue; }
    if (level < d[3]) continue;
    st.status = 1;
    log('📜 新任务解锁：' + d[1]);
  }
}

function acceptNextMission(auto) {
  for (const st of G.missions) {
    if (st.status !== 1) continue;
    const d = missionData(st.id);
    if (d[2] === 'TUTORIAL' && GLOBAL.tutorialDone) {
      st.status = 3; st.progress = d[5]; G.completedCount++;
      updateAvailableMissions(99);
      continue;
    }
    st.status = 2;
    G.missionIndex = G.missions.indexOf(st);
    if (!(auto && d[2] === 'TUTORIAL')) {
      log('📖 接受任务【' + d[1] + '】—— ' + d[12]);
    }
    return st;
  }
  return null;
}

function missionProgress(amount) {
  const cm = curMission();
  if (!cm) return;
  const st = cm.state, d = cm.data;
  st.progress = Math.min(d[5], st.progress + amount);
  log('📌 任务进度：' + d[1] + ' ' + st.progress + '/' + d[5]);
  if (st.status === 2 && st.progress >= d[5]) {
    st.status = 3;
    G.completedCount++;
    if (d[2] === 'TUTORIAL') { GLOBAL.tutorialDone = true; saveGlobal(); }
    const p = curPet();
    log('✅ 主线任务完成：' + d[1]);
    addExp(p, d[6]);
    addGold(p, d[7]);
    if (d[8]) {
      log('🎁 获得奖励物品：' + d[8]);
      addBadge(d[8], '主线任务「' + d[1] + '」奖励');
      if (p.inventory.length < INV_CAP[p.stage]) {
        p.inventory.push(equipObj(d[8], '主线任务「' + d[1] + '」奖励', 'ACCESSORY', 8, 8, 30, 15, 0, '', true));
        refreshEquipAch();
      } else log('🎒 背包已满，奖励物品未能发放');
    }
    achSet('mission_master', G.completedCount);
    updateAvailableMissions(p.level);
    if (G.missions.some(m => m.status === 1)) {
      const nxt = acceptNextMission(true);
      if (nxt) { const nd = missionData(nxt.id); if (nd[2] === 'TUTORIAL' && nd[11] !== undefined) {} }
    }
  }
}

function allMissionsComplete() {
  return !G.missions.some(m => m.status === 1 || m.status === 2 || m.status === 3);
}

// ================= 怪物与战斗 =================
function genMonster(level, loc, forceBoss) {
  const locMin = loc ? (loc.min !== undefined ? loc.min : loc[3]) : 1;
  const locMax = loc ? (loc.max !== undefined ? loc.max : loc[4]) : 1;
  const locBoss = loc ? (loc.boss !== undefined ? loc.boss : loc[5]) : 0;
  const types = loc && loc.types && loc.types.length ? loc.types : null;
  const pool = types ? PET_DATA.filter(x => types.includes(x[1])) : PET_DATA;
  const base = H.pick(pool.length ? pool : PET_DATA);
  let lv = loc ? H.clamp(level, locMin, locMax) + H.rnd(5) - 2 : level;
  lv = Math.max(1, lv);
  const isBoss = !!forceBoss || (loc ? H.rnd(100) < locBoss : false);
  let name = base[0];
  let type = base[1];
  let hp = (isBoss ? 120 : 60) + (lv - 1) * 15;
  let atk = (isBoss ? 30 : 15) + (lv - 1) * 4;
  if (isBoss && H.rnd(100) < 30) {
    if (H.rnd(2) === 0) {
      const names = ['UB01:寄生', 'UB02:膨胀', 'UB03:雷电', 'UB04:喷射', 'UB05:大胃王'];
      name = names[H.rnd(5)];
      hp = 200 + (lv - 1) * 30;
      atk = 40 + (lv - 1) * 8;
      return { name, type: '究极异兽', hp, maxHp: hp, attack: atk, isBoss: true, level: lv };
    } else {
      const names = ['暗黑狼', '阴影魔', '夜魇', '暗影刺客', '黑骑士'];
      name = names[H.rnd(5)];
      hp = 180 + (lv - 1) * 25;
      atk = 35 + (lv - 1) * 7;
      return { name, type: '暗兽', hp, maxHp: hp, attack: atk, isBoss: true, level: lv };
    }
  }
  return { name, type, hp, maxHp: hp, attack: atk, isBoss, level: lv };
}

function calcNormalDamage(attack, defense) {
  const raw = attack + H.rnd(11) - 5;
  const minDmg = Math.max(1, Math.floor(attack * 3 / 10));
  return Math.max(minDmg, raw - Math.floor(defense / 2));
}

function findLocByName(name) {
  for (let i = 0; i < DATA.LOCATIONS.length; i++) if (DATA.LOCATIONS[i][0] === name) return i;
  // 模糊：包含关系
  for (let i = 0; i < DATA.LOCATIONS.length; i++) if (name && (name.includes(DATA.LOCATIONS[i][0]) || DATA.LOCATIONS[i][0].includes(name))) return i;
  return 0;
}
function locObj(i) {
  const l = DATA.LOCATIONS[i];
  return { idx: i, name: l[0], desc: l[1], types: l[2], min: l[3], max: l[4], boss: l[5] };
}

function startBattle(monster, isBoss, ctx) {
  const p = curPet();
  p.usedUltimate = false;
  G.battle = { monster, isBoss: !!isBoss, ctx, pendingShield: -1, over: false };
  G.view = 'battle';
  dexSee(monster.name);
  log('⚔️ 遭遇 ' + monster.name + '（' + monster.type + '）Lv.' + monster.level + ' HP ' + monster.hp + ' 攻击 ' + monster.attack + (isBoss ? ' 【BOSS】' : ''));
  if (isBestTime(p)) log('⏰ 现在是' + slotName(p.bestSlot) + '，处于最佳攻击时间！伤害+25%');
  render();
}

function battlePush(msg) { G.battleMsg.push(msg); if (G.battleMsg.length > 40) G.battleMsg.shift(); }

function onVictory() {
  const b = G.battle, p = curPet(), m = b.monster;
  if (b.ctx.type === 'contest') {
    log('🏅 击败 ' + m.name + '！');
    finishBattle('victory');
    return;
  }
  const isBoss = b.isBoss;
  const expGain = isBoss ? 100 + H.rnd(40) : 40 + H.rnd(20);
  const goldGain = isBoss ? 60 + H.rnd(25) : 25 + H.rnd(15);
  addExp(p, expGain);
  addGold(p, goldGain);
  log('🏆 战斗胜利！获得 ' + expGain + ' 经验、' + goldGain + ' 金币');
  if (p.activeBall) { p.ballLeft--; if (p.ballLeft <= 0) { p.activeBall = null; log('⏳ 能量球效果结束'); } else log('⏳ 能量球剩余 ' + p.ballLeft + ' 场'); }

  G.player.battlesWon++;
  G.player.consecutiveWins++;
  achAdd('first_blood', 1);
  achAdd('monster_slayer', 1);
  achAdd('survivor', 1);
  achSet('unbeatable', Math.max(achProg('unbeatable'), G.player.consecutiveWins));
  if (isBoss) {
    G.player.bossesDefeated++;
    achAdd('boss_slayer', 1);
    achAdd('boss_master', 1);
    if (p.hp >= actualMaxHp(p)) achAdd('perfectionist', 1);
  }
  achSet('novice', Math.max(achProg('novice'), p.level));
  achSet('experienced', Math.max(achProg('experienced'), p.level));
  achSet('master', Math.max(achProg('master'), p.level));
  achSet('rich', Math.max(achProg('rich'), p.totalGold));
  achSet('millionaire', Math.max(achProg('millionaire'), p.totalGold));

  if (b.ctx.type === 'mission') {
    const before = curMission();
    const d = before ? before.data : null;
    missionProgress(1);
    if (d && d[2] === 'BOSS') {
      const ex = 100 + H.rnd(100), eg = 200 + H.rnd(200);
      addExp(p, ex); addGold(p, eg);
      log('👑 BOSS额外奖励：+' + ex + ' 经验，+' + eg + ' 金币');
    }
    if (d && d[2] === 'FINAL') {
      addExp(p, 500); addGold(p, 1000); fullHeal(p);
      p.inventory.push(equipObj('传说勋章', '完成最终任务的证明', 'ACCESSORY', 50, 50, 200, 100, 0, '', true));
      log('🎖️ 获得「传说勋章」！');
    }
  }
  finishBattle('victory');
}

function finishBattle(result) {
  const b = G.battle;
  if (!b) return;
  const ctx = b.ctx || {};
  if (result === 'defeat' && (ctx.type === 'mission' || ctx.type === 'endless' || ctx.type === 'contest')) {
    offerAdRevive(() => finishBattleDefeat(ctx, 'defeat'));
    return;
  }
  finishBattleDefeat(ctx, result);
}

function finishBattleDefeat(ctx, result) {
  const b = G.battle;
  if (!b) return;
  G.battle = null;
  G.battleMsg = [];
  if (ctx.type === 'mission') {
    const p = curPet();
    if (result === 'defeat') {
      G.player.consecutiveWins = 0;
      log('💀 任务失败，返回城镇休整…');
    } else if (result === 'escape') {
      log('🏃 你逃跑了，任务未完成…');
    }
    healPet(p, 20); restoreMana(p);
    G.view = 'main';
    render();
  } else if (ctx.type === 'endless') {
    const p = curPet();
    if (result === 'victory') { healPet(p, 20); restoreMana(p); log('🛏️ 休息恢复：HP+20，MP 回复'); }
    else if (result === 'defeat') { G.player.consecutiveWins = 0; log('💀 你倒下了，返回营地…'); }
    G.view = 'main';
    render();
  } else if (ctx.type === 'contest') {
    contestFinishRound(result);
  } else {
    G.view = 'main';
    render();
  }
}

function bUseSkill(idx) {
  const b = G.battle;
  if (!b || b.over) return;
  const p = curPet();
  const sk = p.skills[idx];
  if (!sk) return;
  if (sk.cdLeft > 0) { log('⏳ 技能冷却中（剩余 ' + sk.cdLeft + ' 回合）'); render(); return; }
  if (p.mp < sk.mp) { log('💧 MP 不足（需要 ' + sk.mp + '）'); render(); return; }
  p.mp -= sk.mp;
  if (sk.cd > 0) sk.cdLeft = sk.cd;
  const m = b.monster;
  let lastDmg = 0, lastCrit = false;
  if (['治疗术', '花疗', '圣洁之光', '治愈波动'].includes(sk.name)) {
    healPet(p, 50);
    log('💚 ' + p.name + ' 使用「' + sk.name + '」，恢复 50 HP（当前 ' + p.hp + '/' + actualMaxHp(p) + '）');
  } else {
    const ti = typeInfo(p.type);
    let typeMul = 1;
    if (sk.el) {
      if (ti.strong.includes(m.type)) typeMul = 1.5;
      else if (ti.weak.includes(m.type)) typeMul = 0.7;
    }
    const timeMul = isBestTime(p) ? 1.25 : 1;
    let dmg = Math.floor(sk.dmg * typeMul * timeMul) + Math.floor(actualAtk(p) / 2);
    const crit = H.rnd(100) < 20;
    if (crit) dmg *= 2;
    m.hp = Math.max(0, m.hp - dmg);
    lastDmg = dmg; lastCrit = crit;
    log('⚔️ ' + p.name + ' 使用「' + sk.name + '」，对 ' + m.name + ' 造成 ' + dmg + ' 伤害' + (crit ? '（暴击！）' : '') + (typeMul > 1 ? '（效果拔群）' : typeMul < 1 ? '（效果不佳）' : ''));
  }
  Sfx.play(lastDmg ? 'skill' : 'heal');
  if (m.hp <= 0) {
    Sfx.play('victory');
    afterFx(() => onVictory(), 560);
    return;
  }
  monsterTurn();
  fxAnim('#my-fighter', 'fx-attack', 450);
  if (lastDmg) fxFloat('-' + lastDmg, lastCrit ? 'crit' : 'dmg', '#foe-fighter');
  else fxFloat('+50', 'heal', '#my-fighter');
}

function monsterTurn() {
  const b = G.battle;
  if (!b) return;
  const p = curPet(), m = b.monster;
  let dmg = calcNormalDamage(m.attack, actualDef(p));
  if (b.pendingShield >= 0) {
    const idx = b.pendingShield; b.pendingShield = -1;
    if (p.shields[idx] > 0) {
      p.shields[idx]--;
      const sh = DATA.SHIELDS[idx];
      const pct = sh[1] + H.rnd(sh[2] - sh[1] + 1);
      dmg = Math.max(1, Math.floor(dmg * pct / 100));
      log('🛡️ ' + sh[0] + ' 生效（剩 ' + p.shields[idx] + ' 个）：只受到 ' + pct + '% 伤害 → ' + dmg + ' 点');
    }
  }
  p.hp = Math.max(0, p.hp - dmg);
  log('👹 ' + m.name + ' 反击，造成 ' + dmg + ' 伤害（' + p.name + ' HP ' + p.hp + '/' + actualMaxHp(p) + '）');
  if (p.hp <= 0) {
    const idx = G.player.currentPetIndex;
    let nextIdx = -1;
    for (let i = 0; i < G.player.pets.length; i++) if (i !== idx && G.player.pets[i].hp > 0) { nextIdx = i; break; }
    if (nextIdx >= 0) {
      G.player.currentPetIndex = nextIdx;
      curPet().usedUltimate = false;
      log('🔄 ' + p.name + ' 倒下了！轮番上阵：' + curPet().name + ' 上场！');
      render();
      Sfx.play('hit');
      fxAnim('#foe-fighter', 'fx-attack', 450);
      fxFloat('-'+dmg, 'dmg', '#my-fighter');
      return;
    }
    render();
    Sfx.play('defeat');
    fxAnim('#foe-fighter', 'fx-attack', 450);
    fxAnim('#my-fighter', 'fx-hit', 450);
    fxFloat('-'+dmg, 'dmg', '#my-fighter');
    afterFx(() => finishBattle('defeat'), 650);
    return;
  }
  for (const sk of p.skills) if (sk.cdLeft > 0) sk.cdLeft--;
  p.mp = Math.min(p.maxMp, p.mp + p.manaRegen);
  render();
  Sfx.play(dmg > 60 ? 'crit' : 'hit');
  fxAnim('#foe-fighter', 'fx-attack', 450);
  fxAnim('#my-fighter', 'fx-hit', 450);
  fxFloat('-'+dmg, 'dmg', '#my-fighter');
}

function bUseBall(ballIdx) {
  const b = G.battle, p = curPet(), m = b.monster;
  const ball = p.pokeBalls[ballIdx];
  if (!ball) return;
  p.pokeBalls.splice(ballIdx, 1);
  let rate = ball.min + H.rnd(ball.max - ball.min + 1);
  if (ball.special && m.type === ball.special) { rate += ball.bonus; if (rate > 90) rate = 90; }
  const finalRate = m.isBoss ? Math.floor(rate / 2) : rate;
  log('🎯 投出「' + ball.name + '」，捕获率 ' + finalRate + '%');
  Sfx.play('ball');
  render();
  fxCapture('#foe-fighter');
  if (H.rnd(100) < finalRate) {
    const cp = makePet(m.name, DATA.TYPES[m.type] ? m.type : '普', false, p.catchCount + 1);
    cp.maxHp = m.maxHp; cp.hp = Math.max(1, m.hp); cp.baseAttack = m.attack;
    cp.baseHp = m.maxHp; cp.baseAtk = m.attack; cp.baseDef = Math.max(1, Math.floor(m.attack * 0.8));
    cp.defense = cp.baseDef;
    p.catchCount++;
    dexCatch(cp.name);
    achAdd('collector', 1);
    achAdd('master_collector', 1);
    if (addPetToTeam(cp)) log('✨ 成功捕获 ' + cp.name + '！已加入队伍（' + G.player.pets.length + '/300）');
    else { p.captured.push({ name: cp.name, type: cp.type, level: cp.level }); log('✨ 成功捕获 ' + cp.name + '！队伍已满，已存入收集仓库'); }
    Sfx.play('capture');
    afterFx(() => finishBattle('catch'), 900);
  } else {
    log('💢 ' + m.name + ' 挣脱了，愤怒地看着你（本回合不反击）');
    render();
    fxFloat('挣脱了！', 'info', '#foe-fighter');
  }
}

function bUltimate() {
  const b = G.battle, p = curPet();
  if (p.gems.rare < 1) { log('💎 没有稀有宝石，无法使用必杀技'); render(); return; }
  if (p.usedUltimate) { log('本场战斗已使用过必杀技'); render(); return; }
  p.gems.rare--; p.usedUltimate = true;
  const nm = DATA.ULT_NAMES[p.type] || '终极冲击';
  b.monster.hp = Math.max(0, b.monster.hp - 1000);
  log('💥 ' + p.name + ' 使用必杀技「' + nm + '」，造成 1000 伤害！');
  Sfx.play('ultimate');
  fxFlash('radial-gradient(circle, rgba(253,230,138,.9), transparent 70%)');
  render();
  fxAnim('#my-fighter', 'fx-attack', 450);
  fxFloat('💥 1000', 'crit', '#foe-fighter');
  if (b.monster.hp <= 0) { Sfx.play('victory'); afterFx(() => onVictory(), 700); }
}

function bEscape() {
  const b = G.battle;
  if (H.rnd(100) < 50) { log('🏃 逃跑成功！'); finishBattle('escape'); }
  else { log('🏃 逃跑失败！'); monsterTurn(); }
}

function bSetShield(i) {
  const b = G.battle, p = curPet();
  if (p.shields[i] <= 0) { log('🛡️ 没有' + DATA.SHIELDS[i][0] + '，请先去商店购买'); render(); return; }
  b.pendingShield = i;
  Sfx.play('shield');
  log('🛡️ 本回合将使用「' + DATA.SHIELDS[i][0] + '」减伤，请选择技能');
  render();
}

// ================= 剧情/无尽推进 =================
function storyContinue() {
  acceptNextMission(false);
  let cm = curMission();
  if (!cm) {
    if (allMissionsComplete()) {
      log('🎉 所有主线任务已完成！可以切换到无尽模式继续挑战');
    } else {
      const p = curPet();
      updateAvailableMissions(p.level);
      cm = curMission() || (acceptNextMission(true) ? curMission() : null);
      if (!cm) { log('⏳ 还没有可接任务，先去自由战斗升级吧（可在菜单切换无尽模式）'); }
    }
  }
  if (!cm) { render(); return; }
  const st = cm.state, d = cm.data;
  if (st.status !== 2) { render(); return; }
  G.view = 'main';
  const proceed = () => storyContinueAct(cm);
  if (d[13] && !G.storyShown[d[0]]) {
    G.storyShown[d[0]] = 1;
    showStoryModal('主线 ' + d[0] + ' · ' + d[1], d[13], proceed);
  } else proceed();
}

function storyContinueAct(cm) {
  const st = cm.state, d = cm.data;
  const p = curPet();
  if (d[2] === 'TUTORIAL') {
    log('👨‍🏫 导师：技能是战斗中最重要的攻击手段，先看看你的技能吧！');
    log('📘 ' + p.name + ' 的技能：' + p.skills.map(s => '「' + s.name + '」').join(' '));
    missionProgress(1);
    render(); return;
  }
  if (d[2] === 'COLLECT') {
    let got = 0;
    const need = d[5] - st.progress;
    for (let i = 0; i < need; i++) {
      if (H.rnd(100) < 60) { got++; }
    }
    if (got > 0) { log('🔍 在' + d[9] + '搜索中…找到了 ' + got + ' 份' + d[10] + '！'); missionProgress(got); }
    else log('🔍 在' + d[9] + '搜索中…什么都没找到，再试一次吧');
    render(); return;
  }
  const locIdx = findLocByName(d[9]);
  const loc = locObj(locIdx);
  const monster = genMonster(p.level, loc, d[11]);
  startBattle(monster, d[11], { type: 'mission', missionId: d[0] });
}

function exploreLocation(idx) {
  const loc = locObj(idx);
  const p = curPet();
  if (!G.explored.includes(loc.name)) G.explored.push(loc.name);
  if (G.explored.length >= 10) achSet('explorer', Math.max(achProg('explorer'), G.explored.length));
  log('🗺️ 探索【' + loc.name + '】—— ' + loc.desc);
  // 随机事件：宝藏 15%，恶魔 10%
  if (H.rnd(100) < 15) {
    const story = H.pick(DATA.STORIES.treasure);
    log('📜 ' + story);
    achAdd('treasure_hunter', 1);
    const r = H.rnd(3);
    if (r === 0) { const g = 20 + H.rnd(30); addGold(p, g); log('💰 发现宝藏：获得 ' + g + ' 金币'); }
    else if (r === 1) { const e = 15 + H.rnd(25); addExp(p, e); log('✨ 发现宝藏：获得 ' + e + ' 经验'); }
    else { healPet(p, 30); p.mp = Math.min(p.maxMp, p.mp + 20); log('💚 发现宝藏：恢复 30 HP 与 20 MP'); }
  } else if (H.rnd(100) < 10) {
    const story = H.pick(DATA.STORIES.demon);
    log('📜 ' + story);
    if (confirm(story + '\n\n是否接受恶魔的交易？（确定=接受：等级-2，经验清零，+100金币并回满）')) {
      if (p.level > 2) {
        p.level -= 2; p.exp = 0; p.expNext = p.level * 60; addGold(p, 100); fullHeal(p);
        achAdd('demon_dealer', 1);
        log('😈 与恶魔交易：等级降到 ' + p.level + '，获得 100 金币并回满状态');
      } else log('😈 等级太低，恶魔不屑于与你交易');
    } else log('🙅 你拒绝了恶魔的交易');
  }
  const isBoss = H.rnd(100) < loc.boss;
  const monster = genMonster(p.level, loc, isBoss);
  startBattle(monster, isBoss, { type: 'endless', locIdx: idx });
}

// ================= 新游戏 / 存档 =================
function listSaves() { return Store.get('hsy_saves', []); }
function writeSaves(list) { Store.set('hsy_saves', list); }

function createNewGame(saveName, mode, trainerName, type) {
  const saves = listSaves();
  if (!saves.includes(saveName)) { saves.push(saveName); writeSaves(saves); }
  G.currentSave = saveName;
  G.mode = mode === 'endless' ? 'endless' : 'story';
  G.explored = [];
  G.battle = null; G.contest = null; G.duel = null; G.logs = []; G.battleMsg = [];
  newPlayer(trainerName);
  initAch();
  initMissions();
  const racer = PET_DATA.find(x => x[1] === type);
  const starterName = racer ? racer[0] : '小宠';
  const starter = makePet(starterName, type, true, 0);
  starter.gold = 200; starter.totalGold = 200;
  addPetToTeam(starter);
  G.dex = { seen: {}, caught: {} };
  G.badges = {};
  G.storyShown = {};
  dexSee(starter.name); dexCatch(starter.name);
  log('🎮 欢迎 ' + G.player.name + '！初始伙伴：' + starter.name + '（' + starter.type + '）');
  log('💰 初始金币 200');
  acceptNextMission(true);
  G.view = 'main';
  saveGame();
  render();
}

function saveGame() {
  if (!G.currentSave) return false;
  const data = {
    v: 2, savedAt: Date.now(), player: G.player, missions: G.missions, missionIndex: G.missionIndex,
    completedCount: G.completedCount, mode: G.mode, ach: G.ach, explored: G.explored,
    dex: G.dex, badges: G.badges, storyShown: G.storyShown
  };
  const ok = Store.set('hsy_save_' + G.currentSave, data);
  if (ok) log('💾 已保存到存档：' + G.currentSave);
  else log('❌ 保存失败（浏览器存储不可用）');
  return ok;
}

function loadSave(name) {
  const d = Store.get('hsy_save_' + name, null);
  if (!d) return false;
  G.player = d.player;
  G.missions = d.missions || DATA.MISSIONS.map(m => ({ id: m[0], status: m[0] === 1 ? 1 : 0, progress: 0 }));
  G.missionIndex = d.missionIndex || 0;
  G.completedCount = d.completedCount || 0;
  G.mode = d.mode || 'story';
  G.ach = d.ach || {};
  if (Object.keys(G.ach).length === 0) initAch();
  DATA.ACHIEVEMENTS.forEach(a => { if (!G.ach[a[0]]) G.ach[a[0]] = { progress: 0, unlocked: false }; });
  G.explored = d.explored || [];
  G.dex = d.dex || { seen: {}, caught: {} };
  G.badges = d.badges || {};
  G.storyShown = d.storyShown || {};
  if (!G.dex.seen) G.dex.seen = {};
  if (!G.dex.caught) G.dex.caught = {};
  (G.player.pets || []).forEach(p => { if (p.name) { dexSee(p.name); dexCatch(p.name); } });
  G.currentSave = name;
  G.logs = [];
  G.battle = null; G.contest = null; G.duel = null; G.battleMsg = [];
  (G.player.pets || []).forEach(ensurePet);
  G.view = 'main';
  log('📂 读取存档：' + name);
  return true;
}

function deleteSave(name) {
  Store.del('hsy_save_' + name);
  Store.del('hsy_bak_' + name);
  const saves = listSaves().filter(x => x !== name);
  writeSaves(saves);
  if (G.currentSave === name) { G.player = null; G.missions = null; G.currentSave = ''; }
}

function backupSave(name) {
  const d = Store.get('hsy_save_' + name, null);
  if (!d) return false;
  Store.set('hsy_bak_' + name, d);
  return true;
}
function hasBackup(name) { return !!Store.get('hsy_bak_' + name, null); }
function restoreBackup(name) {
  const d = Store.get('hsy_bak_' + name, null);
  if (!d) return false;
  Store.set('hsy_save_' + name, d);
  const saves = listSaves();
  if (!saves.includes(name)) { saves.push(name); writeSaves(saves); }
  return true;
}

function equipObj(name, desc, type, atk, def, hp, mp, price, el, unique) {
  return { name, desc, type, atk, def, hp, mp, price: price || 0, el: el || '', unique: !!unique };
}
