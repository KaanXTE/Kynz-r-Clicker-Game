// --- OYUN DEĞİŞKENLERİ ---
let score = 0;
let clickPower = 1;
let autoClickSpeed = 0;
let powerCost = 200;
let autoCost = 500;
let maxScore = parseInt(localStorage.getItem('maxScore')) || 0;
let isAutoUnlocked = false;
let isPunished = false;

// CPS SİSTEMİ (GECİKMESİZ)
let clickTimestamps = []; 
let lastClickTime = 0;
const clickThreshold = 66; // 15 CPS Sınırı

const scoreDisplay = document.getElementById('score');
const maxScoreDisplay = document.getElementById('max-score');
const costDisplay = document.getElementById('cost-display');
const autoCostDisplay = document.getElementById('auto-cost-display');
const autoSpeedDisplay = document.getElementById('auto-speed');
const cpsValueDisplay = document.getElementById('cps-value');
const clickBtn = document.getElementById('click-btn');
const upgradeBtn = document.getElementById('upgrade-btn');
const buyAutoBtn = document.getElementById('buy-auto-btn');
const alertBox = document.getElementById('alert-box');
const body = document.getElementById('main-body');

maxScoreDisplay.innerText = maxScore;

// --- TIKLAMA OLAYI ---
clickBtn.addEventListener('click', (e) => {
    if (isPunished) return;
    const now = Date.now();
    
    // Güvenlik kontrolü
    if (!e.isTrusted) return; 

    // 15 CPS Limit Kontrolü
    if (now - lastClickTime < clickThreshold) {
        applyPunishment();
        return;
    }

    lastClickTime = now;
    clickTimestamps.push(now);
    
    score += clickPower;
    checkState();
    updateUI();
    calculateCPS();
});

// GECİKMESİZ CPS HESAPLAMA
function calculateCPS() {
    const now = Date.now();
    clickTimestamps = clickTimestamps.filter(ts => now - ts < 1000);
    const currentCPS = clickTimestamps.length;
    cpsValueDisplay.innerText = currentCPS;
    
    // 12 CPS üstünde rengi değiştir (uyarı)
    cpsValueDisplay.style.color = currentCPS >= 12 ? "#ffcc00" : "#ff00ff";
}

// CPS'in sürekli güncel kalması için periyodik kontrol
setInterval(calculateCPS, 100);

// --- CEZA SİSTEMİ ---
function applyPunishment() {
    isPunished = true;
    clickBtn.disabled = true;
    body.style.filter = "grayscale(1) contrast(2)";
    alertBox.innerText = "🚨 KURAL İHLALİ! 15 CPS Aşıldı. (5sn Ceza)";
    alertBox.classList.remove('hidden');

    setTimeout(() => {
        isPunished = false;
        clickBtn.disabled = false;
        alertBox.classList.add('hidden');
        body.style.filter = "none";
    }, 5000);
}

// --- MAĞAZA İŞLEMLERİ ---
upgradeBtn.addEventListener('click', () => {
    if (score >= powerCost) {
        score -= powerCost;
        clickPower += 10;
        powerCost += 200;
        updateUI();
    }
});

buyAutoBtn.addEventListener('click', () => {
    if (isAutoUnlocked && score >= autoCost) {
        score -= autoCost;
        autoClickSpeed += 1;
        autoCost += 500;
        updateUI();
    }
});

// Otomatik Tıklama Döngüsü
setInterval(() => {
    if (autoClickSpeed > 0) {
        score += autoClickSpeed;
        checkState();
        updateUI();
    }
}, 1000);

// OYUN DURUM KONTROLÜ
function checkState() {
    if (score > maxScore) {
        maxScore = score;
        localStorage.setItem('maxScore', maxScore);
    }
    
    // 1000 Puan Kilidi (Arka plan sabit bırakıldı)
    if (score >= 1000 && !isAutoUnlocked) {
        isAutoUnlocked = true;
        document.getElementById('auto-click-item').style.opacity = "1";
        document.getElementById('auto-lock-msg').style.display = "none";
        autoCostDisplay.style.display = "block";
        buyAutoBtn.innerText = "SATIN AL";
        buyAutoBtn.disabled = false;
    }
}

// ARAYÜZÜ GÜNCELLE
function updateUI() {
    scoreDisplay.innerText = Math.floor(score);
    maxScoreDisplay.innerText = maxScore;
    autoSpeedDisplay.innerText = autoClickSpeed;
    costDisplay.innerText = "Maliyet: " + powerCost;
    autoCostDisplay.innerText = "Maliyet: " + autoCost;
    upgradeBtn.disabled = score < powerCost;
    if (isAutoUnlocked) buyAutoBtn.disabled = score < autoCost;
}

// --- SAYFA KAPATMA ONAYI ---
window.addEventListener('beforeunload', (e) => {
    e.preventDefault();
    e.returnValue = ''; 
});

// AÇILIŞ EKRANINI KAPATMA
const introOverlay = document.getElementById('intro-overlay');
const startBtn = document.getElementById('start-game-btn');
startBtn.addEventListener('click', () => {
    introOverlay.style.opacity = '0';
    setTimeout(() => introOverlay.style.visibility = 'hidden', 1000);
});

updateUI();