// ================= КОНФИГУРАЦИЯ ПЕРСОНАЖЕЙ =================
const CHARACTERS = {
    shin: { name: 'Шин', hp: 800, img: 'images/shin.png', bgImg: 'backgrounds/shin.jpg', desc: 'Мастер боевых искусств. Быстрый и ловкий противник.', achievementId: 1, order: 1 },
    brick: { name: 'Кирпич', hp: 2500, img: 'images/brick.png', bgImg: 'backgrounds/brick.jpg', desc: 'Громила с огромной силой. Медленный, но опасный.', achievementId: 2, order: 2 },
    needle: { name: 'Игла', hp: 6500, img: 'images/needle.png', bgImg: 'backgrounds/needle.jpg', desc: 'Смертоносная ассасин. Её атаки точны и быстры.', achievementId: 3, order: 3 },
    ghost: { name: 'Призрак', hp: 12000, img: 'images/ghost.png', bgImg: 'backgrounds/ghost.jpg', desc: 'Таинственный воин в маске. Невероятная сила духа.', achievementId: 4, order: 4 },
    dandy: { name: 'Щёголь', hp: 18000, img: 'images/dandy.png', bgImg: 'backgrounds/dandy.jpg', desc: 'Изысканный боец с парными мечами.', achievementId: 5, order: 5 },
    lynx: { name: 'Рысь', hp: 350000, img: 'images/lynx.png', bgImg: 'backgrounds/lynx.jpg', desc: 'БОСС ГЛАВЫ 1. Легендарный воин.', achievementId: 6, isBoss: true, order: 6 }
};

const CHARACTER_ORDER = ['shin', 'brick', 'needle', 'ghost', 'dandy', 'lynx'];

// Промо коды со статистикой
let promoCodes = {
    'START2025': { gold: 1000, promo: 5, used: false, activations: 0 },
    'SHADOW': { gold: 500, promo: 2, used: false, activations: 0 },
    'FIGHT2': { gold: 2000, promo: 10, used: false, activations: 0 },
    'WELCOME': { gold: 500, promo: 3, used: false, activations: 0 }
};

// 5 СЛОТОВ РЕКЛАМЫ СО СТАТИСТИКОЙ
let adSlots = [
    { id: 1, imageUrl: '', videoUrl: '', linkUrl: '', text: 'Смотрите рекламу и получите золото!', reward: 500, timer: 5, views: 0 },
    { id: 2, imageUrl: '', videoUrl: '', linkUrl: '', text: 'Бонусная реклама!', reward: 500, timer: 5, views: 0 },
    { id: 3, imageUrl: '', videoUrl: '', linkUrl: '', text: 'Специальное предложение!', reward: 500, timer: 5, views: 0 },
    { id: 4, imageUrl: '', videoUrl: '', linkUrl: '', text: 'Уникальная награда!', reward: 500, timer: 5, views: 0 },
    { id: 5, imageUrl: '', videoUrl: '', linkUrl: '', text: 'Последний шанс!', reward: 500, timer: 5, views: 0 }
];

// Общая статистика
let stats = { totalAdViews: 0, totalPromoActivations: 0 };
let currentAdSlot = 0;
let gameVersion = '1.0';

const ACHIEVEMENTS = [
    { id: 1, name: 'Победа над Шином', desc: 'Победите Шина', reward: 100 },
    { id: 2, name: 'Громила повержен', desc: 'Победите Кирпича', reward: 250 },
    { id: 3, name: 'Острая победа', desc: 'Победите Иглу', reward: 500 },
    { id: 4, name: 'Охотник на призраков', desc: 'Победите Призрака', reward: 1000 },
    { id: 5, name: 'Модный победитель', desc: 'Победите Щёголя', reward: 2000 },
    { id: 6, name: 'ЛЕГЕНДА', desc: 'Победите Рысь', reward: 10000 },
    { id: 7, name: 'Новичок', desc: '100 кликов', reward: 50 },
    { id: 8, name: 'Воин', desc: '1000 кликов', reward: 200 },
    { id: 9, name: 'Богач', desc: '10000 золота', reward: 500 },
    { id: 10, name: 'Глава 1', desc: 'Пройдите главу 1', reward: 5000 }
];

// Telegram WebApp
const tg = window.Telegram.WebApp;
if(tg && tg.ready) tg.expand();

// Игровые данные
let game = {
    gold: 500, totalGold: 0, promoCurrency: 0, damage: 1, critChance: 5, critDamage: 200,
    energy: 100, maxEnergy: 100, prestige: 0, clicks: 0, totalCrits: 0, day: 1,
    lastLogin: null, lastSave: null, achievements: [], chapter1Complete: false, usedPromoCodes: [],
    costs: { damage: 15, critChance: 75, critDamage: 150, maxEnergy: 300 },
    currentEnemy: 'shin', enemyHp: 800, musicOn: true, soundOn: true
};

let autoSaveInterval, energyRegenInterval, adTimerInterval, adTimeLeft = 0;

// ================= ИНИЦИАЛИЗАЦИЯ =================
window.onload = function() {
    showLoadingScreen();
};

function showLoadingScreen() {
    const loadingBar = document.getElementById('loadingBar');
    const loadingScreen = document.getElementById('loadingScreen');
    let progress = 0;
    const loadInterval = setInterval(() => {
        progress += Math.random() * 15 + 5;
        if (progress >= 100) {
            progress = 100;
            clearInterval(loadInterval);
            setTimeout(() => {
                loadingScreen.classList.add('hidden');
                setTimeout(() => {
                    loadingScreen.style.display = 'none';
                    initGame();
                }, 500);
            }, 500);
        }
        loadingBar.style.width = progress + '%';
    }, 200);
}

function initGame() {
    loadGame();
    checkDaily();
    initAudio();
    updateUI();
    renderDevCharSelect();
    renderDevPromoCodes();
    renderAdSlots();
    renderAdSlotsStats();
    updateVersionBadge();
    updateDevStats();
    
    autoSaveInterval = setInterval(() => { saveGame(true); }, 10000);
    energyRegenInterval = setInterval(() => {
        if(game.energy < game.maxEnergy) { game.energy++; updateUI(); }
    }, 60000);
    
    setInterval(checkAchievements, 2000);
    
    const charContainer = document.getElementById('charContainer');
    charContainer.addEventListener('touchstart', function(e) {
        e.preventDefault();
        handleAttack(e.touches[0].clientX, e.touches[0].clientY);
    }, { passive: false });
    charContainer.addEventListener('mousedown', function(e) {
        handleAttack(e.clientX, e.clientY);
    });
    
    document.addEventListener('click', initAudio, { once: true });
    window.addEventListener('beforeunload', () => { saveGame(true); });
}

function initAudio() {
    const music = document.getElementById('bgMusic');
    if (game.musicOn && music.paused) {
        music.volume = 0.3;
        music.play().catch(e => console.log('Audio autoplay blocked'));
    }
}

function toggleMusic() {
    game.musicOn = !game.musicOn;
    const music = document.getElementById('bgMusic');
    const btn = document.getElementById('musicBtn');
    if (game.musicOn) { music.play(); btn.innerHTML = '🎵'; showToast('🎵 Музыка включена'); }
    else { music.pause(); btn.innerHTML = '🔇'; showToast('🔇 Музыка выключена'); }
    saveGame();
}

function toggleSound() {
    game.soundOn = !game.soundOn;
    const btn = document.getElementById('soundBtn');
    btn.innerHTML = game.soundOn ? '🔊' : '🔇';
    showToast(game.soundOn ? '🔊 Звук включён' : '🔇 Звук выключен');
    saveGame();
}

function playSound(soundId) {
    if (!game.soundOn) return;
    const sound = document.getElementById(soundId);
    if (sound) { sound.currentTime = 0; sound.volume = 0.5; sound.play().catch(e => {}); }
}

// ================= БОЕВАЯ СИСТЕМА =================
function handleAttack(x, y) {
    if (game.energy <= 0) { showToast('⚡ Нет энергии! Купите в магазине'); return; }
    game.energy--; game.clicks++; playSound('clickSound');
    
    let dmg = game.damage * (1 + (game.prestige * 0.1));
    let isCrit = Math.random() * 100 < game.critChance;
    
    if (isCrit) {
        dmg = Math.floor(dmg * (game.critDamage / 100));
        game.totalCrits++;
        showDamage(x, y, `CRIT ${dmg}!`, true);
        playSound('critSound');
    } else {
        showDamage(x, y, dmg, false);
    }
    
    const img = document.getElementById('charImg');
    img.classList.remove('hit'); void img.offsetWidth; img.classList.add('hit');
    
    game.enemyHp -= dmg;
    if (game.enemyHp < 0) game.enemyHp = 0;
    
    let goldGain = Math.floor(dmg / 3);
    game.gold += goldGain; game.totalGold += goldGain;
    
    if (game.enemyHp <= 0) { enemyDefeated(); }
    updateUI();
}

function enemyDefeated() {
    playSound('winSound');
    const char = CHARACTERS[game.currentEnemy];
    let bonus = Math.floor(char.hp / 20);
    game.gold += bonus; game.totalGold += bonus;
    showToast(`💀 ${char.name} повержен! +${bonus} 💰`);
    
    if (!game.achievements.includes(char.achievementId)) {
        game.achievements.push(char.achievementId);
        const ach = ACHIEVEMENTS.find(a => a.id === char.achievementId);
        game.gold += ach.reward;
        showToast(`🏆 ${ach.name}!`);
    }
    setTimeout(() => { nextEnemy(); }, 1000);
}

function nextEnemy() {
    let currentIndex = CHARACTER_ORDER.indexOf(game.currentEnemy);
    if (currentIndex < CHARACTER_ORDER.length - 1) {
        const nextEnemyKey = CHARACTER_ORDER[currentIndex + 1];
        playSound('transitionSound');
        setTimeout(() => {
            game.currentEnemy = nextEnemyKey;
            const nextChar = CHARACTERS[game.currentEnemy];
            game.enemyHp = nextChar.hp;
            document.body.style.backgroundImage = `url('${nextChar.bgImg}')`;
            updateCharacterDisplay();
            showToast(`⚔️ Новый: ${nextChar.name}!`);
            updateUI(); saveGame();
        }, 300);
    } else {
        if (!game.chapter1Complete) {
            game.chapter1Complete = true;
            if (!game.achievements.includes(10)) {
                game.achievements.push(10); game.gold += 5000;
                setTimeout(() => { document.getElementById('prestigeChapterModal').classList.add('active'); }, 1000);
            }
        }
        showToast('🏆 Глава 1 пройдена! Заново...');
        setTimeout(() => {
            game.currentEnemy = 'shin'; game.enemyHp = CHARACTERS.shin.hp;
            document.body.style.backgroundImage = `url('${CHARACTERS.shin.bgImg}')`;
            updateCharacterDisplay(); updateUI();
        }, 2000);
    }
}

// ================= РЕКЛАМНАЯ СИСТЕМА =================
function watchAd() {
    document.getElementById('adModal').classList.add('active');
    const ad = adSlots[currentAdSlot];
    const mediaContainer = document.getElementById('adMediaContainer');
    const adText = document.getElementById('adText');
    const adTimerEl = document.getElementById('adTimer');
    const adCloseBtn = document.getElementById('adCloseBtn');
    const adCounter = document.getElementById('adCounter');
    
    mediaContainer.innerHTML = '';
    adCounter.textContent = `(Реклама ${currentAdSlot + 1}/5)`;
    
    if (ad.imageUrl) {
        const img = document.createElement('img');
        img.src = ad.imageUrl; img.className = 'ad-image';
        img.onclick = () => { if (ad.linkUrl) window.open(ad.linkUrl, '_blank'); };
        mediaContainer.appendChild(img);
    }
    if (ad.videoUrl) {
        const video = document.createElement('video');
        video.src = ad.videoUrl; video.className = 'ad-video';
        video.autoplay = true; video.muted = true; video.loop = true;
        mediaContainer.appendChild(video);
    }
    
    adText.textContent = ad.text;
    adTimeLeft = ad.timer;
    adTimerEl.textContent = `Подождите: ${adTimeLeft}с`;
    adCloseBtn.disabled = true;
    adCloseBtn.textContent = `Получить ${ad.reward} 💰`;
    
    adTimerInterval = setInterval(() => {
        adTimeLeft--;
        adTimerEl.textContent = `Подождите: ${adTimeLeft}с`;
        if (adTimeLeft <= 0) {
            clearInterval(adTimerInterval);
            adTimerEl.textContent = '✅ Готово!';
            adCloseBtn.disabled = false;
            adCloseBtn.textContent = `Получить ${ad.reward} 💰`;
        }
    }, 1000);
}

function closeAd() {
    clearInterval(adTimerInterval);
    document.getElementById('adModal').classList.remove('active');
    const ad = adSlots[currentAdSlot];
    ad.views++; stats.totalAdViews++;
    game.gold += ad.reward; game.totalGold += ad.reward;
    showToast(`📺 +${ad.reward} 💰`); playSound('winSound');
    currentAdSlot = (currentAdSlot + 1) % 5;
    document.getElementById('currentAdSlot').textContent = currentAdSlot + 1;
    updateUI(); updateDevStats(); saveGame();
}

function testAd() { watchAd(); }

function saveAdConfig() {
    const slot = adSlots[currentAdSlot];
    slot.imageUrl = document.getElementById('adImageUrl').value;
    slot.videoUrl = document.getElementById('adVideoUrl').value;
    slot.linkUrl = document.getElementById('adLinkUrl').value;
    slot.text = document.getElementById('adTextContent').value || 'Смотрите рекламу и получите золото!';
    slot.reward = parseInt(document.getElementById('adReward').value) || 500;
    slot.timer = parseInt(document.getElementById('adTimer').value) || 5;
    localStorage.setItem('sf2_adSlots', JSON.stringify(adSlots));
    showToast(`✅ Реклама слота ${currentAdSlot + 1} сохранена!`);
    renderAdSlots(); renderAdSlotsStats(); saveGame();
}

function loadAdConfig() {
    const saved = localStorage.getItem('sf2_adSlots');
    if (saved) adSlots = JSON.parse(saved);
    renderAdSlots(); renderAdSlotsStats();
}

function renderAdSlots() {
    const container = document.getElementById('adSlotsList');
    if (!container) return;
    container.innerHTML = '';
    adSlots.forEach((slot, index) => {
        const div = document.createElement('div');
        div.className = 'promo-code-list-item';
        div.style.cursor = 'pointer';
        div.style.background = index === currentAdSlot ? 'rgba(224, 64, 251, 0.3)' : 'rgba(224, 64, 251, 0.1)';
        div.innerHTML = `<div><strong style="color: var(--dev-accent);">Слот ${index + 1}</strong>: ${slot.timer}с | ${slot.reward} 💰</div><button class="promo-code-delete-btn" onclick="selectAdSlot(${index})">📝</button>`;
        container.appendChild(div);
    });
    document.getElementById('currentAdSlot').textContent = currentAdSlot + 1;
}

function renderAdSlotsStats() {
    const container = document.getElementById('adSlotsStatsList');
    if (!container) return;
    container.innerHTML = '';
    adSlots.forEach((slot, index) => {
        const div = document.createElement('div');
        div.className = 'ad-slot-stat';
        div.innerHTML = `<span>📺 Слот ${index + 1}</span><span style="color: var(--dev-accent); font-weight: bold;">${slot.views} просмотров</span>`;
        container.appendChild(div);
    });
}

function selectAdSlot(index) {
    currentAdSlot = index;
    const slot = adSlots[index];
    document.getElementById('adImageUrl').value = slot.imageUrl;
    document.getElementById('adVideoUrl').value = slot.videoUrl;
    document.getElementById('adLinkUrl').value = slot.linkUrl;
    document.getElementById('adTextContent').value = slot.text;
    document.getElementById('adReward').value = slot.reward;
    document.getElementById('adTimer').value = slot.timer;
    renderAdSlots();
    showToast(`📝 Выбран слот ${index + 1}`);
}

// ================= СТАТИСТИКА =================
function updateDevStats() {
    document.getElementById('totalAdViews').textContent = stats.totalAdViews;
    let totalPromo = 0;
    Object.values(promoCodes).forEach(code => { totalPromo += code.activations; });
    document.getElementById('totalPromoActivations').textContent = totalPromo;
    renderAdSlotsStats();
}

// ================= ВЕРСИЯ ИГРЫ =================
function saveVersion() {
    gameVersion = document.getElementById('devVersionInput').value || '1.0';
    localStorage.setItem('sf2_version', gameVersion);
    updateVersionBadge();
    showToast(`✅ Версия ${gameVersion} сохранена!`);
    saveGame();
}

function updateVersionBadge() {
    const saved = localStorage.getItem('sf2_version');
    if (saved) { gameVersion = saved; document.getElementById('devVersionInput').value = gameVersion; }
    document.getElementById('versionBadge').textContent = `v${gameVersion}`;
}

// ================= МОДАЛЬНОЕ ОКНО ПРЕСТИЖА =================
function closePrestigeChapterModal() { document.getElementById('prestigeChapterModal').classList.remove('active'); }
function doPrestigeFromModal() { closePrestigeChapterModal(); doPrestige(); }

// ================= МАГАЗИН =================
function buyEnergy() {
    if (game.gold >= 100) {
        game.gold -= 100; game.energy = Math.min(game.energy + 50, game.maxEnergy);
        showToast('⚡ +50 Энергии!'); playSound('clickSound'); updateUI(); saveGame();
    } else { showToast('❌ Недостаточно золота'); }
}

function updateCharacterDisplay() {
    const char = CHARACTERS[game.currentEnemy];
    document.getElementById('charImg').src = char.img;
    document.getElementById('charDesc').textContent = char.desc;
    document.getElementById('charImg').onerror = function() {
        this.style.display = 'none';
        const container = document.getElementById('charContainer');
        container.style.background = 'rgba(0,0,0,0.6)';
        container.style.border = '3px solid #fff';
        container.innerHTML = `<div style="color:#fff; text-align:center; padding: 20px;"><div style="font-size: 24px; font-weight: bold;">${char.name}</div><div style="font-size: 12px; color: #aaa;">(Нет картинки)</div></div>`;
    };
}

function buyUpgrade(type) {
    let cost = game.costs[type];
    if (game.gold >= cost) {
        game.gold -= cost;
        if (type === 'damage') game.damage++;
        if (type === 'critChance') game.critChance = Math.min(game.critChance + 1, 50);
        if (type === 'critDamage') game.critDamage += 10;
        if (type === 'maxEnergy') { game.maxEnergy += 10; game.energy = game.maxEnergy; }
        game.costs[type] = Math.floor(cost * 1.6);
        showToast('✅ Улучшено!'); playSound('clickSound'); updateUI(); saveGame();
    } else { showToast('❌ Недостаточно золота'); }
}

// ================= ПРОМО КОДЫ =================
function activatePromoCode() {
    const input = document.getElementById('promoCodeInput');
    const code = input.value.trim().toUpperCase();
    if (!code) { showToast('❌ Введите код!'); return; }
    if (game.usedPromoCodes.includes(code)) { showToast('❌ Код уже использован!'); return; }
    if (promoCodes[code]) {
        const promo = promoCodes[code];
        game.gold += promo.gold; game.totalGold += promo.gold; game.promoCurrency += promo.promo;
        game.usedPromoCodes.push(code);
        promo.activations++; stats.totalPromoActivations++;
        showToast(`🎁 Код активирован! +${promo.gold} 💰 +${promo.promo} 💎`);
        playSound('winSound'); input.value = ''; updateUI(); updateDevStats(); renderDevPromoCodes(); saveGame();
    } else { showToast('❌ Неверный код!'); }
}

function buyPromoItem(item) {
    const items = { 'gold1000': { cost: 5, gold: 1000 }, 'gold5000': { cost: 20, gold: 5000 }, 'energy': { cost: 3, energy: 100 }, 'damage5': { cost: 10, damage: 5 } };
    const purchase = items[item];
    if (!purchase) return;
    if (game.promoCurrency >= purchase.cost) {
        game.promoCurrency -= purchase.cost;
        if (purchase.gold) { game.gold += purchase.gold; game.totalGold += purchase.gold; }
        if (purchase.energy) { game.energy = game.maxEnergy; }
        if (purchase.damage) { game.damage += purchase.damage; }
        showToast('✅ Покупка успешна!'); playSound('winSound'); updateUI(); saveGame();
    } else { showToast('❌ Недостаточно промо валюты!'); }
}

// ================= МЕНЮ РАЗРАБОТЧИКА =================
function openDevMenu() { document.getElementById('devPasswordModal').style.display = 'flex'; }
function closeDevPasswordModal() { document.getElementById('devPasswordModal').style.display = 'none'; document.getElementById('devPasswordInput').value = ''; }

function checkDevPassword() {
    const password = document.getElementById('devPasswordInput').value;
    if (password === '159000a') {
        closeDevPasswordModal();
        switchScreen('dev', document.querySelectorAll('.nav-btn')[0]);
        renderDevCharSelect(); renderDevPromoCodes(); renderAdSlots(); renderAdSlotsStats(); updateDevStats();
        showToast('🔧 Меню разработчика открыто');
    } else { showToast('❌ Неверный пароль!'); document.getElementById('devPasswordInput').value = ''; }
}

function closeDevMenu() { switchScreen('battle', document.querySelectorAll('.nav-btn')[0]); }

function renderDevCharSelect() {
    const container = document.getElementById('devCharSelect');
    container.innerHTML = '';
    CHARACTER_ORDER.forEach(key => {
        const char = CHARACTERS[key];
        const btn = document.createElement('button');
        btn.className = `char-select-btn ${game.currentEnemy === key ? 'active' : ''}`;
        btn.textContent = char.name;
        btn.onclick = () => devSelectCharacter(key);
        container.appendChild(btn);
    });
}

function devSelectCharacter(key) {
    game.currentEnemy = key; game.enemyHp = CHARACTERS[key].hp;
    document.body.style.backgroundImage = `url('${CHARACTERS[key].bgImg}')`;
    updateCharacterDisplay(); renderDevCharSelect(); updateUI();
    showToast(`👤 Персонаж: ${CHARACTERS[key].name}`); saveGame();
}

function devAddGold() {
    const input = document.getElementById('devGoldInput');
    const amount = parseInt(input.value);
    if (amount > 0) {
        game.gold += amount; game.totalGold += amount;
        showToast(`💰 Добавлено ${amount} золота`); input.value = ''; updateUI(); saveGame();
    }
}

function devCreatePromoCode() {
    const nameInput = document.getElementById('devPromoCodeName');
    const rewardGoldInput = document.getElementById('devPromoCodeReward');
    const rewardPromoInput = document.getElementById('devPromoCodePromo');
    const name = nameInput.value.trim().toUpperCase();
    const gold = parseInt(rewardGoldInput.value) || 0;
    const promo = parseInt(rewardPromoInput.value) || 0;
    if (name && (gold > 0 || promo > 0)) {
        promoCodes[name] = { gold, promo, used: false, activations: 0 };
        showToast(`🎁 Промо код ${name} создан!`);
        nameInput.value = ''; rewardGoldInput.value = ''; rewardPromoInput.value = '';
        renderDevPromoCodes(); saveGame();
    } else { showToast('❌ Заполните все поля!'); }
}

function devDeletePromoCode(code) {
    if (confirm(`Удалить промо код ${code}?`)) {
        delete promoCodes[code];
        showToast(`🗑️ Промо код ${code} удалён`);
        renderDevPromoCodes(); updateDevStats(); saveGame();
    }
}

function renderDevPromoCodes() {
    const container = document.getElementById('devPromoCodesList');
    container.innerHTML = '';
    Object.entries(promoCodes).forEach(([code, data]) => {
        const div = document.createElement('div');
        div.className = 'promo-code-list-item';
        div.innerHTML = `<div><strong style="color: var(--dev-accent);">${code}</strong>: ${data.gold} 💰 + ${data.promo} 💎<div style="color: #888; font-size: 10px; margin-top: 3px;">Активаций: ${data.activations}</div></div><button class="promo-code-delete-btn" onclick="devDeletePromoCode('${code}')">🗑️</button>`;
        container.appendChild(div);
    });
}

// ================= СБРОС ПРОГРЕССА =================
function showResetModal() { document.getElementById('resetModal').style.display = 'flex'; }
function hideResetModal() { document.getElementById('resetModal').style.display = 'none'; }

function confirmReset() {
    game = { gold: 500, totalGold: 0, promoCurrency: 0, damage: 1, critChance: 5, critDamage: 200, energy: 100, maxEnergy: 100, prestige: 0, clicks: 0, totalCrits: 0, day: 1, lastLogin: null, lastSave: null, achievements: [], chapter1Complete: false, usedPromoCodes: [], costs: { damage: 15, critChance: 75, critDamage: 150, maxEnergy: 300 }, currentEnemy: 'shin', enemyHp: 800, musicOn: game.musicOn, soundOn: game.soundOn };
    stats = { totalAdViews: 0, totalPromoActivations: 0 };
    adSlots.forEach(slot => { slot.views = 0; });
    Object.values(promoCodes).forEach(code => { code.activations = 0; });
    document.body.style.backgroundImage = `url('${CHARACTERS.shin.bgImg}')`;
    updateCharacterDisplay(); hideResetModal();
    showToast('☠️ Прогресс сброшен!'); playSound('winSound'); updateUI(); updateDevStats(); saveGame();
}

// ================= ПРЕСТИЖ =================
function doPrestige() {
    let points = Math.floor(game.clicks / 1000);
    if (points < 1) points = 1;
    if (confirm(`Престиж: ${points} очков?\n+${points * 10}% к урону навсегда`)) {
        game.prestige += points; game.gold = 500; game.damage = 1; game.critChance = 5; game.critDamage = 200;
        game.maxEnergy = 100; game.energy = 100; game.currentEnemy = 'shin'; game.enemyHp = CHARACTERS.shin.hp;
        game.costs = { damage: 15, critChance: 75, critDamage: 150, maxEnergy: 300 };
        document.body.style.backgroundImage = `url('${CHARACTERS.shin.bgImg}')`;
        updateCharacterDisplay(); showToast(`🔄 Престиж! +${points} очков`); playSound('winSound'); updateUI(); saveGame();
    }
}

function checkAchievements() {
    ACHIEVEMENTS.forEach((ach) => {
        if (!game.achievements.includes(ach.id)) {
            let unlocked = false;
            if (ach.id === 7 && game.clicks >= 100) unlocked = true;
            else if (ach.id === 8 && game.clicks >= 1000) unlocked = true;
            else if (ach.id === 9 && game.totalGold >= 10000) unlocked = true;
            else if (ach.id === 10 && game.chapter1Complete) unlocked = true;
            if (unlocked) {
                game.achievements.push(ach.id); game.gold += ach.reward; game.totalGold += ach.reward;
                showToast(`🏆 ${ach.name}! +${ach.reward} 💰`); playSound('winSound');
            }
        }
    });
    updateUI();
}

function checkDaily() {
    const today = new Date().toDateString();
    if (game.lastLogin !== today) {
        game.day++; game.lastLogin = today; game.energy = game.maxEnergy;
        showToast(`📅 День ${game.day}! Энергия восстановлена.`); saveGame();
    }
}

function switchScreen(screenId, btn) {
    document.querySelectorAll('.screen').forEach(s => s.classList.remove('active'));
    document.getElementById('screen-' + screenId).classList.add('active');
    document.querySelectorAll('.nav-btn').forEach(b => b.classList.remove('active'));
    if(btn) btn.classList.add('active');
    if (screenId === 'profile') renderAchievements();
    if (screenId === 'dev') { renderAdSlotsStats(); updateDevStats(); }
}

function updateUI() {
    const char = CHARACTERS[game.currentEnemy];
    document.getElementById('uiGold').innerText = Math.floor(game.gold);
    document.getElementById('uiEnergy').innerText = `${game.energy}/${game.maxEnergy}`;
    let energyPct = (game.energy / game.maxEnergy) * 100;
    document.getElementById('energyFill').style.width = energyPct + '%';
    document.getElementById('enemyName').innerText = char.name + (char.isBoss ? ' (БОСС)' : '');
    let hpPct = (game.enemyHp / char.hp) * 100;
    document.getElementById('hpFill').style.width = hpPct + '%';
    document.getElementById('hpText').innerText = `${Math.ceil(game.enemyHp)}/${char.hp}`;
    document.getElementById('shopDmg').innerText = game.damage;
    document.getElementById('shopCrit').innerText = game.critChance;
    document.getElementById('shopCritDmg').innerText = game.critDamage;
    document.getElementById('shopEnergy').innerText = game.maxEnergy;
    document.getElementById('costDmg').innerText = game.costs.damage;
    document.getElementById('costCrit').innerText = game.costs.critChance;
    document.getElementById('costCritDmg').innerText = game.costs.critDamage;
    document.getElementById('costEnergy').innerText = game.costs.maxEnergy;
    document.getElementById('btnBuyDmg').disabled = game.gold < game.costs.damage;
    document.getElementById('btnBuyCrit').disabled = game.gold < game.costs.critChance;
    document.getElementById('btnBuyCritDmg').disabled = game.gold < game.costs.critDamage;
    document.getElementById('btnBuyEnergy').disabled = game.gold < game.costs.maxEnergy;
    document.getElementById('statKills').innerText = game.achievements.filter(id => id <= 6).length;
    document.getElementById('statClicks').innerText = game.clicks;
    document.getElementById('statPrestige').innerText = game.prestige;
    document.getElementById('statDay').innerText = game.day;
    document.getElementById('statCrits').innerText = game.totalCrits;
    document.getElementById('statTotalGold').innerText = Math.floor(game.totalGold);
}

function renderAchievements() {
    const list = document.getElementById('achievementsList');
    list.innerHTML = '';
    ACHIEVEMENTS.forEach(ach => {
        const unlocked = game.achievements.includes(ach.id);
        list.innerHTML += `<div class="achievement-item ${unlocked ? 'unlocked' : 'locked'}"><div style="font-weight: bold; color: ${unlocked ? '#4caf50' : '#888'}">${unlocked ? '✅' : '🔒'} ${ach.name}</div><div style="font-size: 12px; color: #aaa; margin-top: 5px;">${ach.desc} | ${ach.reward} 💰</div></div>`;
    });
}

function showDamage(x, y, text, isCrit) {
    const el = document.createElement('div');
    el.className = `damage-popup ${isCrit ? 'crit' : ''}`;
    el.innerText = text;
    el.style.left = (x - 40) + 'px'; el.style.top = (y - 80) + 'px';
    document.body.appendChild(el);
    setTimeout(() => el.remove(), 1000);
}

function showToast(msg) {
    const t = document.getElementById('toast');
    t.innerText = msg; t.classList.add('show');
    setTimeout(() => t.classList.remove('show'), 2500);
}

// ================= АВТОСОХРАНЕНИЕ =================
function saveGame(showIndicator = false) {
    game.lastSave = new Date().toISOString();
    localStorage.setItem('sf2_chapter1', JSON.stringify(game));
    localStorage.setItem('sf2_promoCodes', JSON.stringify(promoCodes));
    localStorage.setItem('sf2_adSlots', JSON.stringify(adSlots));
    localStorage.setItem('sf2_version', gameVersion);
    localStorage.setItem('sf2_currentAdSlot', currentAdSlot);
    localStorage.setItem('sf2_stats', JSON.stringify(stats));
    if (showIndicator) {
        const indicator = document.getElementById('saveIndicator');
        indicator.classList.add('show');
        setTimeout(() => indicator.classList.remove('show'), 2000);
    }
}

function loadGame() {
    const saved = localStorage.getItem('sf2_chapter1');
    const savedPromo = localStorage.getItem('sf2_promoCodes');
    const savedAdSlots = localStorage.getItem('sf2_adSlots');
    const savedVersion = localStorage.getItem('sf2_version');
    const savedCurrentAdSlot = localStorage.getItem('sf2_currentAdSlot');
    const savedStats = localStorage.getItem('sf2_stats');
    
    if (saved) { const parsed = JSON.parse(saved); game = { ...game, ...parsed }; }
    if (savedPromo) promoCodes = { ...promoCodes, ...JSON.parse(savedPromo) };
    if (savedAdSlots) adSlots = JSON.parse(savedAdSlots);
    if (savedVersion) gameVersion = savedVersion;
    if (savedCurrentAdSlot) currentAdSlot = parseInt(savedCurrentAdSlot);
    if (savedStats) stats = JSON.parse(savedStats);
    
    const char = CHARACTERS[game.currentEnemy];
    if (char) { document.body.style.backgroundImage = `url('${char.bgImg}')`; updateCharacterDisplay(); }
    if (!game.musicOn) document.getElementById('musicBtn').innerHTML = '🔇';
    if (!game.soundOn) document.getElementById('soundBtn').innerHTML = '🔇';
}