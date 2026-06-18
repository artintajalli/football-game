let coins = parseInt(localStorage.getItem('football_coins')) || 500;
let inventory = JSON.parse(localStorage.getItem('football_inventory')) || [];
let selectedPlayerIndex = null;

let level = parseInt(localStorage.getItem('football_level')) || 1;
let xp = parseInt(localStorage.getItem('football_xp')) || 0;

let isPenaltyBusy = false;
let isWheelBusy = false;
let isPackBusy = false;

const costs = { normal: 50, gold: 150, signed: 500 };
const rarityNames = {
  normal: "معمولی",
  gold: "طلایی",
  signed: "امضا"
};

const coinsEl = document.getElementById('coins');
const levelEl = document.getElementById('level');
const xpFill = document.getElementById('xpFill');
const xpText = document.getElementById('xpText');
const inventoryEl = document.getElementById('inventory');
const selectedPlayerNameEl = document.getElementById('selectedPlayerName');
const selectedPlayerCardEl = document.getElementById('selectedPlayerCard');
const penaltyResultEl = document.getElementById('penaltyResult');
const packResultEl = document.getElementById('packResult');
const wheelResultEl = document.getElementById('wheelResult');
const packAnimationEl = document.getElementById('packAnimation');
const ballEl = document.getElementById('ball');
const goalkeeperEl = document.getElementById('goalkeeper');
const wheelEl = document.getElementById('wheel');

function saveGame() {
  localStorage.setItem('football_coins', coins);
  localStorage.setItem('football_inventory', JSON.stringify(inventory));
  localStorage.setItem('football_level', level);
  localStorage.setItem('football_xp', xp);
}

function xpNeeded() {
  return 100 + (level - 1) * 50;
}

function addXP(amount) {
  xp += amount;
  let need = xpNeeded();
  while (xp >= need) {
    xp -= need;
    level++;
    need = xpNeeded();
    penaltyResultEl.textContent = `🎉 لِوِل آپ! الان سطح تو شد ${level}`;
  }
}

function updateLevelUI() {
  const need = xpNeeded();
  const pct = Math.min(100, (xp / need) * 100);
  levelEl.textContent = level;
  xpFill.style.width = `${pct}%`;
  xpText.textContent = `${xp} / ${need}`;
}

function updateUI() {
  coinsEl.textContent = coins;
  updateLevelUI();

  inventoryEl.innerHTML = '';
  inventory.forEach((player, index) => {
    const card = document.createElement('div');
    card.className = `card rarity-${player.rarity}${selectedPlayerIndex === index ? ' selected' : ''}`;
    card.innerHTML = `
      <div class="name">${player.name}</div>
      <div class="rarity">${rarityNames[player.rarity]} • ${player.rarity.toUpperCase()}</div>
    `;
    card.onclick = () => selectPlayer(index);
    inventoryEl.appendChild(card);
  });

  if (selectedPlayerIndex !== null && inventory[selectedPlayerIndex]) {
    const p = inventory[selectedPlayerIndex];
    selectedPlayerNameEl.textContent = p.name;
    selectedPlayerCardEl.innerHTML = `
      <div class="avatar">⚽</div>
      <div>
        <div class="player-name">${p.name}</div>
        <div class="player-rarity">${rarityNames[p.rarity]} / ${p.rarity.toUpperCase()}</div>
      </div>
    `;
  } else {
    selectedPlayerNameEl.textContent = 'هیچ‌کس انتخاب نشده';
    selectedPlayerCardEl.innerHTML = `
      <div class="avatar">?</div>
      <div>
        <div class="player-name">بازیکن انتخابی</div>
        <div class="player-rarity">-</div>
      </div>
    `;
  }

  saveGame();
}

function selectPlayer(index) {
  selectedPlayerIndex = index;
  penaltyResultEl.textContent = `✅ بازیکن انتخاب شد: ${inventory[index].name}`;
  updateUI();
}

function resetPenalty() {
  ballEl.style.transition = 'all .45s cubic-bezier(.2,.85,.2,1)';
  ballEl.style.bottom = '22px';
  ballEl.style.left = '50%';
  ballEl.style.transform = 'translateX(-50%)';
  goalkeeperEl.style.transform = 'translateX(-50%)';
  penaltyResultEl.textContent = 'توپ ریست شد.';
}

function startPenalty() {
  if (isPenaltyBusy) return;
  if (selectedPlayerIndex === null) {
    penaltyResultEl.textContent = 'اول یک بازیکن از کلکسیون انتخاب کن!';
    return;
  }

  isPenaltyBusy = true;
  const player = inventory[selectedPlayerIndex];
  penaltyResultEl.textContent = `شوت ${player.name}...`;
  ballEl.style.animation = 'shake .25s linear 2';
  ballEl.style.bottom = '22px';
  ballEl.style.left = '50%';

  setTimeout(() => {
    ballEl.style.animation = 'none';
    ballEl.style.transition = 'all .75s cubic-bezier(.16,.87,.22,1)';
    ballEl.style.bottom = '220px';
    ballEl.style.left = `${40 + Math.random() * 20}%`;
    ballEl.style.transform = 'translateX(-50%) scale(1.08)';

    goalkeeperEl.style.transform = `translateX(-50%) translateX(${Math.random() > 0.5 ? '-22px' : '22px'})`;

    setTimeout(() => {
      const skillBoost = level * 0.01;
      const baseGoalChance = 0.55 + skillBoost;
      const isGoal = Math.random() < Math.min(0.9, baseGoalChance);

      if (isGoal) {
        const rewardCoins = 20 + level * 2;
        const rewardXP = 18 + level * 2;
        coins += rewardCoins;
        addXP(rewardXP);
        penaltyResultEl.textContent = `⚽ گل شد! +${rewardCoins} سکه و +${rewardXP} XP`;
      } else {
        const loseXP = 4;
        addXP(loseXP);
        penaltyResultEl.textContent = `❌ مهار شد! +${loseXP} XP برای تجربه بیشتر`;
      }

      setTimeout(() => {
        resetPenalty();
        updateUI();
        isPenaltyBusy = false;
      }, 800);
    }, 700);
  }, 150);
}

function playPackSound() {
  const AudioCtx = window.AudioContext || window.webkitAudioContext;
  if (!AudioCtx) return;
  const ctx = new AudioCtx();

  const notes = [
    [392, 0.10], [523.25, 0.10], [659.25, 0.14]
  ];

  let t = ctx.currentTime;
  notes.forEach(([freq, dur]) => {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.value = freq;
    gain.gain.setValueAtTime(0.0001, t);
    gain.gain.exponentialRampToValueAtTime(0.08, t + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(t);
    osc.stop(t + dur + 0.02);
    t += dur * 0.75;
  });
}

function openPack(type) {
  if (isPackBusy) return;
  if (coins < costs[type]) {
    packResultEl.textContent = 'سکه کافی نیست!';
    return;
  }

  isPackBusy = true;
  coins -= costs[type];
  packAnimationEl.classList.remove('hidden');
  packAnimationEl.style.animation = 'packPop .7s ease both';
  packResultEl.textContent = 'پک در حال باز شدن...';
  playPackSound();

  setTimeout(() => {
    const rarityRoll = Math.random();
    let rarity = type;

    if (type === 'normal') {
      rarity = rarityRoll < 0.75 ? 'normal' : rarityRoll < 0.95 ? 'gold' : 'signed';
    } else if (type === 'gold') {
      rarity = rarityRoll < 0.55 ? 'gold' : 'signed';
    } else {
      rarity = 'signed';
    }

    const newPlayer = {
      name: `بازیکن ${inventory.length + 1}`,
      rarity
    };

    inventory.push(newPlayer);
    packResultEl.textContent = `✨ ${newPlayer.name} با rarity ${rarityNames[rarity]} اضافه شد!`;
    packAnimationEl.classList.add('hidden');
    updateUI();
    isPackBusy = false;
  }, 1600);
}

function spinWheel() {
  if (isWheelBusy) return;
  isWheelBusy = true;

  const prizes = [0, 50, 100, 200];
  const index = Math.floor(Math.random() * prizes.length);
  const prize = prizes[index];

  const degreeMap = [45, 135, 225, 315];
  const target = 360 * 6 + degreeMap[index];

  wheelResultEl.textContent = 'گردونه در حال چرخش...';
  wheelEl.style.transform = `rotate(${target}deg)`;

  setTimeout(() => {
    coins += prize;
    wheelResultEl.textContent = `🎉 ${prize} سکه بردی!`;
    updateUI();
    isWheelBusy = false;
  }, 3000);
}

updateUI();
resetPenalty();
