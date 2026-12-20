// 《幻兽纪元》HTML 版 —— 系统：商店 / 大赛 / 娱乐场 / 个人中心 / 签到 / 对战
const INV_CAP = { BABY: 100, MIDDLE: 500, ADVANCED: 1000, ULTIMATE: 2000 };
const TM_CAP = { BABY: 4, MIDDLE: 6, ADVANCED: 8, ULTIMATE: 12 };

function refreshEquipAch() {
  const p = curPet();
  achSet('equipment_lover', Math.max(achProg('equipment_lover'), p.inventory.length + p.equipment.length));
}

// ================= 商店：装备 =================
function buyEquip(idx) {
  const p = curPet();
  const r = DATA.EQUIP_SHOP[idx];
  if (!r) return;
  if (p.gold < r[7]) { log('💰 金币不足，需要 ' + r[7]); render(); return; }
  const cap = INV_CAP[p.stage];
  if (p.inventory.length >= cap) { log('🎒 背包已满（' + cap + '）'); render(); return; }
  p.gold -= r[7];
  p.inventory.push(equipObj(r[0], r[1], r[2], r[3], r[4], r[5], r[6], r[7], r[8], false));
  log('🛒 购买了「' + r[0] + '」，花费 ' + r[7] + ' 金币');
  refreshEquipAch();
  render();
}
function equipFromInv(i) {
  const p = curPet();
  const e = p.inventory[i];
  if (!e) return;
  for (let k = p.equipment.length - 1; k >= 0; k--) {
    if (p.equipment[k].type === e.type) p.inventory.push(p.equipment.splice(k, 1)[0]);
  }
  p.inventory.splice(i, 1);
  p.equipment.push(e);
  if (p.hp > actualMaxHp(p)) p.hp = actualMaxHp(p);
  log('⚙️ 装备了「' + e.name + '」');
  render();
}
function unequipSlot(i) {
  const p = curPet();
  const e = p.equipment[i];
  if (!e) return;
  const cap = INV_CAP[p.stage];
  if (p.inventory.length >= cap) { log('🎒 背包已满，无法卸下'); render(); return; }
  p.equipment.splice(i, 1);
  p.inventory.push(e);
  if (p.hp > actualMaxHp(p)) p.hp = actualMaxHp(p);
  log('⚙️ 卸下了「' + e.name + '」');
  render();
}
function discardInv(i) {
  const p = curPet();
  const e = p.inventory[i];
  if (!e) return;
  p.inventory.splice(i, 1);
  log('🗑️ 丢弃了「' + e.name + '」');
  render();
}

// ================= 商店：能量球 =================
function buyEnergy(idx) {
  const p = curPet();
  const r = DATA.ENERGY_BALLS[idx];
  if (!r) return;
  if (p.gold < r[4]) { log('💰 金币不足，需要 ' + r[4]); render(); return; }
  if (p.energyBalls.length >= 50) { log('🎒 能量球背包已满（50）'); render(); return; }
  p.gold -= r[4];
  p.energyBalls.push({ name: r[0], desc: r[1], mult: r[2], dur: r[3], price: r[4], el: r[5] });
  log('🛒 购买了「' + r[0] + '」（' + r[1] + '），花费 ' + r[4] + ' 金币');
  render();
}
function useEnergy(idx) {
  const p = curPet();
  const b = p.energyBalls[idx];
  if (!b) return;
  p.activeBall = b;
  p.ballLeft = b.dur;
  p.energyBalls.splice(idx, 1);
  log('⚡ 激活了「' + b.name + '」：攻击倍率 ' + b.mult + '%，持续 ' + b.dur + ' 场战斗');
  render();
}

// ================= 商店：精灵球 =================
function buyBall(idx) {
  const p = curPet();
  const r = DATA.POKE_BALLS[idx];
  if (!r) return;
  if (p.gold < r[3]) { log('💰 金币不足，需要 ' + r[3]); render(); return; }
  if (p.pokeBalls.length >= 100) { log('🎒 精灵球背包已满（100）'); render(); return; }
  p.gold -= r[3];
  p.pokeBalls.push({ name: r[0], min: r[1], max: r[2], price: r[3], special: r[4], bonus: r[5] });
  log('🛒 购买了「' + r[0] + '」（捕获率 ' + r[1] + '~' + r[2] + '%），花费 ' + r[3] + ' 金币');
  render();
}

// ================= 商店：盾牌 =================
function buyShield(idx, count) {
  const p = curPet();
  const r = DATA.SHIELDS[idx];
  if (!r) return;
  count = Math.max(0, Math.floor(count || 0));
  if (count <= 0) { log('数量必须大于 0'); render(); return; }
  const cost = r[3] * count;
  if (p.gold < cost) { log('💰 金币不足，需要 ' + cost + ' 金币'); render(); return; }
  p.gold -= cost;
  p.shields[idx] += count;
  log('🛡️ 购买了 ' + count + ' 个「' + r[0] + '」，花费 ' + cost + ' 金币');
  render();
}

// ================= 商店：AI 训练 / 倍速 / 跳过 / 宝石 =================
function aiTrain(opt) {
  const p = curPet();
  const costs = { 1: 200, 2: 300, 3: 400, 4: 500 };
  const cost = costs[opt];
  if (p.gold < cost) { log('💰 金币不足，需要 ' + cost); render(); return; }
  p.gold -= cost;
  if (opt === 1) { p.defense += 5; log('🤖 基础训练：防御 +5'); }
  else if (opt === 2) { p.baseAttack += 10; log('🤖 进阶训练：攻击 +10'); }
  else if (opt === 3) { p.maxHp += 50; p.hp = Math.min(p.hp + 50, actualMaxHp(p)); log('🤖 精英训练：HP 上限 +50'); }
  else if (opt === 4) { const s = learnNextSkill(p); log('🤖 属性训练：学会了「' + (s || '（已学完）') + '」'); }
  render();
}
function speedBattle() {
  const p = curPet();
  const cost = 50 * p.level;
  if (p.gold < cost) { log('💰 金币不足，需要 ' + cost); render(); return; }
  p.gold -= cost;
  const e = 40 + H.rnd(20), g = 25 + H.rnd(15);
  addExp(p, e); addGold(p, g);
  log('⚡ 倍速战斗（花费 ' + cost + '）：获得 ' + e + ' 经验、' + g + ' 金币');
  render();
}
function skipBattle() {
  const p = curPet();
  const cost = 100 * p.level;
  if (p.gold < cost) { log('💰 金币不足，需要 ' + cost); render(); return; }
  p.gold -= cost;
  const e = 60 + H.rnd(30), g = 40 + H.rnd(20);
  addExp(p, e); addGold(p, g);
  log('⏩ 跳过战斗（花费 ' + cost + '）：获得 ' + e + ' 经验、' + g + ' 金币');
  render();
}
const GEM_PRICE = { normal: 10, medium: 50, high: 100, rare: 500 };
const GEM_NAME = { normal: '普通宝石', medium: '中等宝石', high: '高级宝石', rare: '稀有宝石' };
function exchangeGem(type) {
  const p = curPet();
  if (p.gems[type] < 1) { log('💎 没有' + GEM_NAME[type]); render(); return; }
  p.gems[type]--;
  addGold(p, GEM_PRICE[type]);
  log('💎 兑换 1 颗' + GEM_NAME[type] + ' → ' + GEM_PRICE[type] + ' 金币');
  render();
}
function buyGem(type, count) {
  const p = curPet();
  count = Math.max(1, Math.floor(count || 1));
  const cost = GEM_PRICE[type] * count;
  if (p.gold < cost) { log('💰 金币不足，需要 ' + cost); render(); return; }
  p.gold -= cost;
  p.gems[type] += count;
  log('💎 购买了 ' + count + ' 颗' + GEM_NAME[type] + '，花费 ' + cost + ' 金币');
  render();
}
function mineGem(times) {
  const p = curPet();
  let exp = 0;
  for (let i = 0; i < times; i++) {
    if (p.stamina < 5) { log('😵 体力不足（需要 5 体力/次）'); break; }
    p.stamina -= 5;
    const r = H.rnd(100);
    if (r < 50) p.gems.normal++;
    else if (r < 80) p.gems.medium++;
    else if (r < 95) p.gems.high++;
    else p.gems.rare++;
    exp++;
  }
  if (exp > 0) log('⛏️ 宝石挖掘 ' + exp + ' 次，消耗 ' + (exp * 5) + ' 体力；当前：普通 ' + p.gems.normal + ' / 中等 ' + p.gems.medium + ' / 高级 ' + p.gems.high + ' / 稀有 ' + p.gems.rare);
  if (exp === 0) log('😵 体力不足（需要 5 体力/次）');
  render();
}

// ================= 技能学习器 =================
function learnSkillTM(name) {
  const p = curPet();
  const cap = TM_CAP[p.stage];
  if (p.skills.length >= cap) { log('📚 技能已达当前阶段上限（' + cap + '）'); render(); return; }
  const idx = DATA.SKILLS.findIndex(s => s[1] === String(name || '').trim());
  if (idx < 0) { log('❓ 没有名为「' + name + '」的技能'); render(); return; }
  if (p.skills.some(s => s.idx === idx)) { log('已学会该技能'); render(); return; }
  p.skills.push(makeSkill(idx));
  achSet('skill_collector', Math.max(achProg('skill_collector'), p.skills.length));
  log('📚 学会了技能「' + DATA.SKILLS[idx][1] + '」');
  render();
}

// ================= 收集仓库 =================
function capturedView() {
  const p = curPet();
  return p.captured || [];
}
function warehouseToTeam(i) {
  const p = curPet();
  const c = p.captured[i];
  if (!c) return;
  if (G.player.pets.length >= 300) { log('🐾 队伍已满（300）'); render(); return; }
  const racer = PET_DATA.find(x => x[0] === c.name);
  const np = makePet(c.name, c.type, false, G.player.pets.length, racer || null);
  np.level = c.level || 1;
  if (racer) { np.maxHp = np.baseHp; np.hp = np.maxHp; np.baseAttack = np.baseAtk; np.defense = np.baseDef; }
  fullHeal(np);
  p.captured.splice(i, 1);
  addPetToTeam(np);
  log('🐾 「' + np.name + '」从收集仓库加入队伍！');
  render();
}

// ================= 个人中心 =================
function switchPet(i) {
  if (i < 0 || i >= G.player.pets.length) return;
  G.player.currentPetIndex = i;
  log('🐾 切换出战宠物为：' + curPet().name);
  render();
}

// ================= 精灵大赛 =================
function startContest(entryFee) {
  const p = curPet();
  if (p.gold < entryFee) { log('💰 金币不足，入场费需要 ' + entryFee); render(); return; }
  p.gold -= entryFee;
  p.usedUltimate = false;
  G.contest = { entryFee, prize: entryFee === 100 ? 1 : 4, wins: 0, round: 0 };
  log('🏟️ 报名精灵大赛（' + (entryFee === 100 ? '普通赛' : '挑战赛') + '），入场费 ' + entryFee + ' 金币');
  contestNextRound();
}
function contestNextRound() {
  const p = curPet(), c = G.contest;
  c.round++;
  const lv = p.level + c.round - 1;
  const types = ['普', '火', '水', '草', '电', '龙', '鬼', '超', '斗', '岩', '冰', '飞'];
  const monster = { name: '大赛选手Lv.' + lv, type: types[(c.round - 1) % 12], hp: 80 + lv * 10, maxHp: 80 + lv * 10, attack: 10 + lv * 2, isBoss: false, level: lv };
  log('🏟️ 第 ' + c.round + '/10 关：' + monster.name + '（' + monster.type + '）');
  startBattle(monster, false, { type: 'contest' });
}
function contestFinishRound(result) {
  const c = G.contest, p = curPet();
  if (!c) { G.view = 'main'; render(); return; }
  if (result === 'victory') {
    c.wins++;
    c.prize *= 2;
    log('🏅 第 ' + c.round + ' 关胜利！奖金累计 ' + c.prize + ' 金币');
    healPet(p, 20);
    p.mp = Math.min(p.maxMp, p.mp + Math.max(10, Math.floor(p.maxMp / 3)));
    if (c.round >= 10) contestFinish(true);
    else contestNextRound();
  } else {
    contestFinish(false);
  }
}
function contestFinish(champion) {
  const c = G.contest, p = curPet();
  if (!c) { G.view = 'main'; render(); return; }
  if (c.wins > 0) { addGold(p, c.prize); log('🎁 精灵大赛结束：赢 ' + c.wins + ' 场，获得 ' + c.prize + ' 金币'); }
  else log('🏟️ 精灵大赛结束：一场未胜，未获得奖金');
  if (champion) {
    p.inventory.push(equipObj('冠军奖章', '精灵大赛冠军证明', 'ACCESSORY', 15, 15, 80, 40, 0, '', true));
    achAdd('contest_champion', 1);
    log('🏆 全胜夺冠！获得「冠军奖章」');
    refreshEquipAch();
  }
  if (p.hp <= 0) log('😵 你已倒下，记得去恢复队伍');
  G.contest = null;
  G.view = 'main';
  render();
}

// ================= 娱乐场 =================
function clawMachine() {
  const p = curPet();
  if (p.gold < 10) { log('💰 金币不足，抓娃娃机需要 10 金币'); render(); return; }
  p.gold -= 10;
  const r = H.rnd(100);
  if (r < 5) { addGold(p, 20); log('🎪 抓娃娃机：抓到金币 +20 ！'); }
  else if (r < 15) {
    p.energyBalls.length < 50 && p.energyBalls.push({ name: '幸运能量球', desc: '抓娃娃机奖品', mult: 130, dur: 1, price: 0, el: '随机' });
    log('🎪 抓娃娃机：获得「幸运能量球」！');
  }
  else if (r < 30) {
    p.pokeBalls.length < 100 && p.pokeBalls.push({ name: '精灵蛋', min: 30, max: 40, price: 0, special: '普通', bonus: 10 });
    log('🎪 抓娃娃机：获得「精灵蛋」！');
  }
  else if (r < 60) {
    p.pokeBalls.length < 100 && p.pokeBalls.push({ name: '普通精灵球', min: 20, max: 25, price: 0, special: '', bonus: 0 });
    log('🎪 抓娃娃机：获得「普通精灵球」！');
  }
  else {
    G.puzzlePieces = (G.puzzlePieces || 0) + 1;
    if (G.puzzlePieces >= 5) {
      G.puzzlePieces = 0;
      p.pokeBalls.length < 100 && p.pokeBalls.push({ name: '大师球', min: 70, max: 90, price: 0, special: '', bonus: 0 });
      log('🎪 抓娃娃机：集齐 5 个拼图碎片，获得「大师球」！');
    } else log('🎪 抓娃娃机：获得拼图碎片（' + G.puzzlePieces + '/5）');
  }
  render();
}

function diceBattle(bet) {
  const p = curPet();
  bet = Math.floor(bet || 0);
  if (bet < 10 || bet > p.gold) { log('🎲 下注需在 10 到 ' + p.gold + ' 金币之间'); render(); return; }
  p.gold -= bet;
  const my = H.rnd(6) + 1 + H.rnd(6) + 1;
  const cpu = H.rnd(6) + 1 + H.rnd(6) + 1;
  if (my > cpu) { p.gold += bet * 2; log('🎲 骰子大战：你 ' + my + ' 点 vs 电脑 ' + cpu + ' 点，你赢了！+ ' + bet + ' 金币'); }
  else if (my < cpu) { log('🎲 骰子大战：你 ' + my + ' 点 vs 电脑 ' + cpu + ' 点，你输了 - ' + bet + ' 金币'); }
  else { p.gold += bet; log('🎲 骰子大战：你 ' + my + ' 点 vs 电脑 ' + cpu + ' 点，平局，退回下注'); }
  render();
}

function startMemory() {
  const today = todayStr();
  let mg = GLOBAL.games || { date: '', count: 0 };
  if (mg.date !== today) mg = { date: today, count: 0 };
  if (mg.count >= 3) { log('🃏 今日记忆翻牌次数已用完（3/3）'); render(); return; }
  mg.count++;
  GLOBAL.games = mg;
  saveGlobal();
  const icons = ['🍀', '🔥', '💧', '⚡', '🌿', '❄️', '🔮', '⭐'];
  const deck = [];
  icons.forEach((ic, i) => { deck.push({ id: i, icon: ic, open: false, done: false }); deck.push({ id: i, icon: ic, open: false, done: false }); });
  for (let i = deck.length - 1; i > 0; i--) { const j = H.rnd(i + 1); const t = deck[i]; deck[i] = deck[j]; deck[j] = t; }
  G.memory = { deck, first: -1, moves: 0, matched: 0, over: false, lock: false };
  G.view = 'memory';
  log('🃏 记忆翻牌开始（今日剩余 ' + (3 - mg.count) + ' 次，限 15 步）');
  render();
}
function memoryFlip(i) {
  const m = G.memory;
  if (!m || m.over || m.lock) return;
  const c = m.deck[i];
  if (!c || c.open || c.done) return;
  if (m.first < 0) { c.open = true; m.first = i; render(); return; }
  if (m.first === i) return;
  const f = m.deck[m.first];
  c.open = true;
  m.moves++;
  if (f.id === c.id) {
    f.done = true; c.done = true; m.matched++; m.first = -1;
    if (m.matched === 8) {
      m.over = true;
      const p = curPet();
      addExp(p, 100);
      log('🃏 全部配对成功！获得 100 经验（用了 ' + m.moves + ' 步）');
    } else if (m.moves >= 15) {
      m.over = true;
      log('🃏 步数用尽（15 步），未完成翻牌');
    }
    render();
  } else {
    m.lock = true;
    m.first = -1;
    render();
    setTimeout(() => {
      if (G.memory !== m) return;
      f.open = false; c.open = false; m.lock = false;
      if (m.moves >= 15 && !m.over) { m.over = true; log('🃏 步数用尽（15 步），未完成翻牌'); }
      render();
    }, 700);
  }
}

function startSpeed() {
  const p = curPet();
  if (p.gold < 20) { log('💰 金币不足，速度挑战需要 20 金币'); render(); return; }
  p.gold -= 20;
  G.speed = { state: 'wait' };
  log('⏱️ 速度挑战开始：看到「现在！」后立刻点击按钮！');
  render();
  const delay = 1000 + Math.random() * 2000;
  setTimeout(() => {
    if (G.speed && G.speed.state === 'wait') { G.speed.state = 'go'; G.speed.t0 = performance.now(); render(); }
  }, delay);
}
function speedClick() {
  if (!G.speed) return;
  if (G.speed.state === 'wait') { G.speed.state = 'done'; G.speed.early = true; log('❌ 太早了！挑战失败'); render(); return; }
  if (G.speed.state !== 'go') return;
  const dt = (performance.now() - G.speed.t0) / 1000;
  const p = curPet();
  let exp = 10;
  if (dt < 0.2) exp = 100; else if (dt < 0.3) exp = 50; else if (dt < 0.5) exp = 30;
  addExp(p, exp);
  G.speed = { state: 'done', ms: Math.round(dt * 1000), exp };
  log('⏱️ 反应时间 ' + Math.round(dt * 1000) + 'ms，获得 ' + exp + ' 经验');
  render();
}

function fortuneWheel() {
  const p = curPet();
  if (p.gold < 5) { log('💰 金币不足，命运轮盘需要 5 金币'); render(); return; }
  p.gold -= 5;
  const r = H.rnd(100);
  if (r < 5) {
    const types = ['WEAPON', 'ARMOR', 'ACCESSORY'];
    const e = equipObj('轮盘装备', '命运轮盘奖品', types[H.rnd(3)], 10 + H.rnd(20), 10 + H.rnd(20), 20 + H.rnd(50), 10 + H.rnd(20), 0, '', false);
    if (p.inventory.length < INV_CAP[p.stage]) p.inventory.push(e); else log('🎡 轮盘装备因背包已满被丢弃');
    log('🎡 命运轮盘：获得随机装备「' + e.name + '」（攻' + e.atk + ' 防' + e.def + ' 血' + e.hp + ' 蓝' + e.mp + '）');
    refreshEquipAch();
  }
  else if (r < 15) { fullHeal(p); log('🎡 命运轮盘：宠物完全恢复！'); }
  else if (r < 30) {
    if (H.rnd(2) === 0) {
      if (p.energyBalls.length < 50) p.energyBalls.push({ name: '轮盘能量球', desc: '命运轮盘奖品', mult: 130, dur: 1, price: 0, el: '' });
      log('🎡 命运轮盘：获得「轮盘能量球」！');
    } else {
      if (p.pokeBalls.length < 100) p.pokeBalls.push({ name: '轮盘精灵球', min: 25, max: 35, price: 0, special: '', bonus: 0 });
      log('🎡 命运轮盘：获得「轮盘精灵球」！');
    }
  }
  else if (r < 50) { addExp(p, 50); log('🎡 命运轮盘：获得 50 经验'); }
  else if (r < 80) { addGold(p, 10); log('🎡 命运轮盘：获得 10 金币'); }
  else log('🎡 命运轮盘：谢谢参与，什么也没得到');
  render();
}

// ================= 每日签到 / 全队恢复 / 广告 =================
function dailyCheckin() {
  const p = curPet();
  const today = todayStr();
  const c = GLOBAL.checkin || { date: '', streak: 0 };
  if (c.date === today) { log('📅 今天已经签到过了，明天再来吧！连续签到 ' + c.streak + ' 天'); render(); return; }
  let streak = 1;
  if (c.date) {
    const diff = Math.round((new Date(today) - new Date(c.date)) / 86400000);
    if (diff === 1) streak = c.streak + 1;
  }
  const gold = 500 + streak * 100;
  const gems = 1 + Math.floor(streak / 3);
  addGold(p, gold);
  p.gems.normal += gems;
  healPet(p, 999999);
  p.mp = p.maxMp;
  GLOBAL.checkin = { date: today, streak };
  saveGlobal();
  log('📅 签到成功！连续签到 ' + streak + ' 天：获得 ' + gold + ' 金币 + ' + gems + ' 普通宝石，宠物状态已回满');
  render();
}

function healAllTeam() {
  const p = curPet();
  const cost = 500;
  if (p.gold < cost) { log('💰 金币不足，全队恢复需要 ' + cost + ' 金币'); render(); return; }
  let revived = 0;
  for (const m of G.player.pets) {
    if (m.hp <= 0) { m.hp = actualMaxHp(m); revived++; }
    else healPet(m, 999999);
    m.mp = m.maxMp;
  }
  p.gold -= cost;
  log('🏥 全队恢复完成：花费 ' + cost + ' 金币，复活 ' + revived + ' 只宠物，全队 HP/MP 回满');
  render();
}

// 广告词与奖励完全对应原版 AdSystem::showAd
const AD_COPIES = [
  { text: '【新手指南】宠物进化系统介绍：等级达到16、31、61时自动进化！', reward: 'gold' },
  { text: '【特性介绍】属性相克系统：克制造成1.5倍伤害，被克制只有0.7倍！', reward: 'energy' },
  { text: '【玩法攻略】精灵大赛：入场100/200金币，10关奖金翻倍，冠军得奖章！', reward: 'ball' },
  { text: '【装备系统】装备武器防具，大幅提升战斗力！', reward: 'exp' },
  { text: '【赞助商】霓猫云网盘：vitalitycat.com  速度稳定，随存随取！', reward: 'gold' },
  { text: '【捕获技巧】使用对应属性的精灵球，捕获率大幅提升！', reward: 'superball' }
];
const AD_REWARD_LABEL = { gold: '金币 +30', exp: '经验 +50', energy: '免费能量球', ball: '免费精灵球', superball: '免费超级球' };

function consumeAdQuota() {
  const today = todayStr();
  let a = GLOBAL.ads || { date: '', count: 0 };
  if (a.date !== today) a = { date: today, count: 0 };
  if (a.count >= 10) return false;
  a.count++;
  GLOBAL.ads = a;
  saveGlobal();
  achAdd('ad_watcher', 1);
  return true;
}

function applyAdReward(p, reward) {
  if (reward === 'gold') { addGold(p, 30); log('📺 广告奖励：金币 +30'); }
  else if (reward === 'exp') { addExp(p, 50); log('📺 广告奖励：经验 +50'); }
  else if (reward === 'energy') {
    if (p.energyBalls.length < 50) { p.energyBalls.push({ name: '免费能量球', desc: '广告奖励', mult: 120, dur: 1, price: 0, el: '' }); log('📺 广告奖励：免费能量球'); }
    else log('🎒 能量球背包已满，广告奖励未能发放');
  } else if (reward === 'ball') {
    if (p.pokeBalls.length < 100) { p.pokeBalls.push({ name: '免费精灵球', min: 20, max: 25, price: 0, special: '', bonus: 0 }); log('📺 广告奖励：免费精灵球'); }
    else log('🎒 精灵球背包已满，广告奖励未能发放');
  } else if (reward === 'superball') {
    if (p.pokeBalls.length < 100) { p.pokeBalls.push({ name: '免费超级球', min: 25, max: 35, price: 0, special: '', bonus: 0 }); log('📺 广告奖励：免费超级球'); }
    else log('🎒 精灵球背包已满，广告奖励未能发放');
  }
}

function showAdModal(ad, onClaim) {
  if (typeof document === 'undefined' || !document.body || !document.createElement) { onClaim(); return; }
  const mask = document.createElement('div');
  mask.className = 'ad-mask';
  const label = AD_REWARD_LABEL[ad.reward];
  mask.innerHTML = '<div class="ad-box">' +
    '<div class="ad-title">📺 广告时间</div>' +
    '<div class="ad-text">' + esc(ad.text) + '</div>' +
    '<div class="ad-progress"><i></i></div>' +
    '<div class="ad-state">广告播放中…</div>' +
    '<button class="btn btn-primary ad-claim" style="display:none">领取奖励（' + label + '）</button></div>';
  document.body.appendChild(mask);
  const bar = mask.querySelector('.ad-progress i');
  const state = mask.querySelector('.ad-state');
  const btn = mask.querySelector('.ad-claim');
  setTimeout(() => { if (bar) bar.style.width = '100%'; }, 30);
  setTimeout(() => {
    if (state) state.textContent = '✅ 广告播放完成！今日剩余广告 ' + adsLeft() + '/10';
    if (btn) {
      btn.style.display = '';
      btn.onclick = () => { if (mask.parentNode) mask.parentNode.removeChild(mask); onClaim(); };
    }
  }, 1800);
}

function watchAd() {
  if (adsLeft() <= 0) { log('📺 今日广告次数已用完（10/10），明天再来'); render(); return; }
  const ad = AD_COPIES[H.rnd(AD_COPIES.length)];
  if (!consumeAdQuota()) { log('📺 今日广告次数已用完（10/10），明天再来'); render(); return; }
  log('📺 广告时间：' + ad.text);
  showAdModal(ad, () => {
    const p = curPet();
    applyAdReward(p, ad.reward);
    render();
  });
}

function reviveWithAd(onAccept) {
  if (adsLeft() <= 0) return false;
  const ad = AD_COPIES[H.rnd(AD_COPIES.length)];
  if (!consumeAdQuota()) return false;
  log('📺 复活广告：' + ad.text);
  showAdModal(ad, () => {
    const p = curPet();
    p.hp = actualMaxHp(p);
    p.mp = p.maxMp;
    log('📺 看广告复活成功！' + p.name + ' 已完全恢复，继续战斗！');
    onAccept();
  });
  return true;
}

function offerAdRevive(onDecline) {
  if (adsLeft() <= 0) { onDecline(); return; }
  if (typeof document === 'undefined' || !document.body || !document.createElement) { onDecline(); return; }
  const mask = document.createElement('div');
  mask.className = 'ad-mask';
  mask.innerHTML = '<div class="ad-box"><div class="ad-title">💀 战斗失败</div>' +
    '<div class="ad-text">是否看广告复活继续战斗？（今日剩余广告 ' + adsLeft() + '/10）</div>' +
    '<div class="row" style="justify-content:center;margin-top:14px">' +
    '<button class="btn btn-gold revive-yes">📺 看广告复活</button>' +
    '<button class="btn revive-no">放弃</button></div></div>';
  document.body.appendChild(mask);
  const close = () => { if (mask.parentNode) mask.parentNode.removeChild(mask); };
  mask.querySelector('.revive-yes').onclick = () => {
    close();
    if (!reviveWithAd(() => { G.view = 'battle'; render(); })) { log('📺 今日广告次数已用完，无法复活'); onDecline(); }
  };
  mask.querySelector('.revive-no').onclick = () => { close(); onDecline(); };
}
function adsLeft() {
  const today = todayStr();
  const a = GLOBAL.ads || { date: '', count: 0 };
  if (a.date !== today) return 10;
  return Math.max(0, 10 - a.count);
}

// ================= 本地双人对战 =================
function duelDamage(att, def, skillDamage) {
  const raw = skillDamage + att.baseAttack + H.rnd(11) - 5;
  const min = Math.max(1, Math.floor(att.baseAttack * 3 / 10));
  return Math.max(min, raw - Math.floor(def.defense / 2));
}
function startDuel(idx2, bet) {
  const p1 = curPet();
  const src2 = G.player.pets[idx2];
  if (!src2 || idx2 === G.player.currentPetIndex) { log('🤝 请选择队伍中另一只宠物作为对手'); render(); return; }
  bet = Math.max(0, Math.floor(bet || 0));
  if (bet > p1.gold) { log('💰 赌注不能超过 ' + p1.gold + ' 金币'); render(); return; }
  const clone = x => JSON.parse(JSON.stringify(x));
  const a = clone(p1), b = clone(src2);
  a.hp = actualMaxHp(p1);
  b.hp = Math.max(1, actualMaxHp(src2));
  b.mp = b.maxMp;
  G.duel = { p1: a, p2: b, idx2, bet, turn: 1, over: false, pend: { 1: 0, 2: 0 }, usedUlt: { 1: false, 2: false } };
  G.view = 'duel';
  log('🤝 本地双人对战开始：' + a.name + ' VS ' + b.name + '，赌注 ' + bet + ' 金币（先手：' + a.name + '）');
  render();
}
function duelShield(idx) {
  const d = G.duel;
  if (!d || d.over) return;
  const side = d.turn;
  const owner = side === 1 ? d.p1 : d.p2;
  if (owner.shields[idx] <= 0) { log('🛡️ 没有' + DATA.SHIELDS[idx][0]); render(); return; }
  owner.shields[idx]--;
  const sh = DATA.SHIELDS[idx];
  const pct = sh[1] + H.rnd(sh[2] - sh[1] + 1);
  d.pend[side] = pct;
  log('🛡️ ' + owner.name + ' 使用「' + sh[0] + '」，本回合只受 ' + pct + '% 伤害');
  render();
}
function duelAct(kind, arg) {
  const d = G.duel;
  if (!d || d.over) return;
  const side = d.turn;
  const att = side === 1 ? d.p1 : d.p2;
  const def = side === 1 ? d.p2 : d.p1;
  const defSide = side === 1 ? 2 : 1;
  if (kind === 'forfeit') {
    log('🏳️ ' + att.name + ' 认输！');
    duelSettle(defSide);
    return;
  }
  let damage = 0, label = '';
  if (kind === 'attack') { damage = duelDamage(att, def, 0); label = '普通攻击'; }
  else if (kind === 'skill') {
    const sk = att.skills[arg];
    if (!sk) return;
    if (att.mp < sk.mp) { log('💧 MP不足'); render(); return; }
    att.mp -= sk.mp;
    const ti = typeInfo(att.type);
    let tm = 1;
    if (sk.el) { if (ti.strong.includes(def.type)) tm = 1.5; else if (ti.weak.includes(def.type)) tm = 0.7; }
    damage = duelDamage(att, def, Math.floor(sk.dmg * tm));
    label = '「' + sk.name + '」';
  }
  else if (kind === 'ult') {
    if (att.gems.rare < 1 || d.usedUlt[side]) { log('💥 无法使用必杀技（需要 1 颗稀有宝石且本场未用过）'); render(); return; }
    att.gems.rare--; d.usedUlt[side] = true;
    damage = duelDamage(att, def, 1000);
    label = '必杀技「' + (DATA.ULT_NAMES[att.type] || '终极冲击') + '」';
  }
  if (d.pend[defSide] > 0) {
    const pct = d.pend[defSide];
    d.pend[defSide] = 0;
    damage = Math.max(1, Math.floor(damage * pct / 100));
    log('🛡️ ' + def.name + ' 的盾牌减伤：只受 ' + pct + '% 伤害');
  }
  def.hp = Math.max(0, def.hp - damage);
  log('⚔️ ' + att.name + ' 使用' + label + '，对 ' + def.name + ' 造成 ' + damage + ' 伤害（' + def.hp + '/' + actualMaxHp(def) + '）');
  if (def.hp <= 0) { duelSettle(side); return; }
  d.turn = d.turn === 1 ? 2 : 1;
  render();
}
function duelSettle(winnerSide) {
  const d = G.duel;
  if (!d) return;
  d.over = true;
  const p = curPet();
  const bet = d.bet;
  if (winnerSide === 1) {
    if (bet > 0) { addGold(p, bet); log('🏆 ' + d.p1.name + ' 获胜！赌注 + ' + bet + ' 金币'); }
    else log('🏆 ' + d.p1.name + ' 获胜！');
  } else {
    if (bet > 0) { p.gold = Math.max(0, p.gold - bet); log('💥 ' + d.p2.name + ' 获胜！失去 ' + bet + ' 金币'); }
    else log('💥 ' + d.p2.name + ' 获胜！');
  }
  G.duel = null;
  G.view = 'main';
  render();
}

// ================= 存档导入导出 / 徽章馆 =================
function exportSaveData() {
  const saves = listSaves();
  const data = {
    format: 'hsy_web_save', version: 2, exportedAt: new Date().toISOString(),
    saves: {}, global: GLOBAL
  };
  saves.forEach(name => {
    data.saves[name] = Store.get('hsy_save_' + name, null);
    const bak = Store.get('hsy_bak_' + name, null);
    if (bak) data.saves[name].__backup = bak;
  });
  return JSON.stringify(data);
}

function doExportSaves() {
  const text = exportSaveData();
  if (typeof document === 'undefined' || !document.createElement) { log('💾 导出数据已生成，但当前环境无法下载文件'); return text; }
  const blob = new Blob([text], { type: 'application/json;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = '幻兽纪元_存档_' + todayStr() + '.json';
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
  log('💾 已导出 ' + listSaves().length + ' 个存档到文件');
  Sfx.play('coin');
  return text;
}

function importSaveData(text) {
  let data;
  try { data = typeof text === 'string' ? JSON.parse(text) : text; }
  catch (e) { log('❌ 导入失败：文件不是有效的 JSON'); return false; }
  if (!data || data.format !== 'hsy_web_save' || !data.saves) { log('❌ 导入失败：不是幻兽纪元存档文件'); return false; }
  const names = Object.keys(data.saves);
  names.forEach(name => {
    const d = data.saves[name];
    if (!d || !d.player) return;
    Store.set('hsy_save_' + name, d);
    if (d.__backup) { Store.set('hsy_bak_' + name, d.__backup); delete d.__backup; }
  });
  const list = listSaves();
  names.forEach(n => { if (!list.includes(n)) list.push(n); });
  writeSaves(list);
  if (data.global) { GLOBAL = data.global; saveGlobal(); }
  log('📥 导入成功：' + names.length + ' 个存档');
  Sfx.play('victory');
  return true;
}

function onImportSaves(input) {
  if (!input || !input.files || !input.files[0]) return;
  const file = input.files[0];
  const reader = new FileReader();
  reader.onload = () => {
    if (importSaveData(String(reader.result))) { alert('存档导入成功！'); render(); }
    else alert('存档导入失败，请确认文件正确');
    input.value = '';
  };
  reader.readAsText(file, 'utf-8');
}

function badgeCount() { return G.badges ? Object.keys(G.badges).length : 0; }

// ================= 帮助 / 制作人员 =================
const HELP_TEXT = [
  ['战斗系统', [
    '1. 技能攻击：消耗 MP 造成伤害，有属性克制（效果拔群 ×1.5，效果不佳 ×0.7）；20% 概率暴击（伤害 ×2）',
    '2. 精灵球捕获：不同球捕获率不同；BOSS 捕获率减半；捕获成功不结算经验金币',
    '3. 查看状态',
    '4. 逃跑：50% 成功',
    '5. 属性必杀技：消耗 1 颗稀有宝石，固定 1000 伤害（无视防御），每场限 1 次',
    '伤害规则：防御最多减免 70%，伤害最低为攻击力 30%',
    '盾牌规则：数值为受到伤害百分比，越低越强；本回合使用盾牌同时可正常放技能'
  ]],
  ['宠物系统', [
    '升级提升属性，每 3 级学新技能',
    '进化：16 级 → 中级，31 级 → 高级，61 级 → 究极',
    '岩狗狗 32 级按时间进化：白天 → 白昼形态 / 夜晚 → 黑夜形态 / 黄昏 → 黄昏形态',
    '多精灵：最多 300 只，可在个人中心切换出战；倒下时自动轮番上阵',
    '技能学习器上限：初级 4 / 中级 6 / 高级 8 / 究极 12',
    '宠物数据来自 PET_DATA 的 166 只幻兽（单属性，按属性互相克制）'
  ]],
  ['宝石系统', [
    '宝石挖掘：个人中心 → 宝石挖掘，耗 5 体力/次；普通 50% / 中等 30% / 高级 15% / 稀有 5%',
    '宝石兑换：普通 10 / 中等 50 / 高级 100 / 稀有 500 金币',
    '稀有宝石用于属性必杀技'
  ]],
  ['时间系统', [
    '最佳攻击时间：对应时段战斗伤害 +25%',
    '时段：午夜 00-02 清晨 05-07 上午 09-11 中午 12-13 下午 15-17 傍晚 17-19 夜晚 21-23',
    '每只宠物有随机的最佳时段，可在状态面板查看'
  ]],
  ['装备系统', [
    '商店购买武器 / 护甲 / 饰品，同一类型只能装备 1 件',
    '背包容量：初级 100 / 中级 500 / 高级 1000 / 究极 2000',
    '能量球：战斗前激活，临时提升攻击（持续多场）'
  ]],
  ['商店功能', [
    '装备 / 能量球 / 精灵球 / 盾牌',
    'AI 训练：防御+5、攻击+10、HP+50、学技能',
    '倍速战斗（50×等级 金币）、跳过战斗（100×等级 金币）',
    '宝石商人：宝石兑换 / 购买'
  ]],
  ['其他功能', [
    '精灵大赛：10 关，奖金每关翻倍，冠军得「冠军奖章」',
    '娱乐场：抓娃娃机 / 骰子大战 / 记忆翻牌 / 速度挑战 / 命运轮盘',
    '看广告：每日 10 次（随机金币/经验/回满/宝石）',
    '主线任务：22 个（6 章 + 隐藏神之试炼）',
    '多存档 + 备份 + JSON 导入导出；每日签到；全队恢复（500 金币）；战斗统计',
    '幻兽图鉴：166 只宠物可筛选/搜索，遇见过目、捕获入册，含种族值与进化链',
    '徽章收藏柜：完成主线任务获得徽章；宠物按种族值在 16/31/61 级真正进化',
    '主线任务首次进入会播放剧情弹窗，展示完整剧情文本',
    '联机大厅：网页版以「本地双人对战」替代局域网 TCP 连接（规则一致：技能/必杀/盾牌/赌注）'
  ]],
  ['其它说明', [
    '前身：宠物大冒险 X；作者：实力之超神  微信 prince81188',
    '网页版存档保存在浏览器 localStorage，可多存档与备份恢复',
    '自动更新不适用于网页版，版本号固定 v1.0.4'
  ]]
];
const CREDITS_TEXT = [
  ['总监制', '实力之超神'], ['主程序', '实力之超神'], ['策划', '实力之超神'], ['剧情', '实力之超神'],
  ['音效', 'Web Audio 合成音'], ['特别感谢', '包子（升级建议）'], ['', '所有玩家和支持者']
];
