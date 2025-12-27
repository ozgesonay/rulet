// --- AYARLAR ---
const WHEEL_NUMBERS = [
    0, 32, 15, 19, 4, 21, 2, 25, 17, 34, 6, 27, 13, 36, 11, 30, 8, 23, 
    10, 5, 24, 16, 33, 1, 20, 14, 31, 9, 22, 18, 29, 7, 28, 12, 35, 3, 26
];
const RED_NUMBERS = [1, 3, 5, 7, 9, 12, 14, 16, 18, 19, 21, 23, 25, 27, 30, 32, 34, 36];
const SLICE_ANGLE = 360 / 37; 

// --- OYUN SINIFI ---
class Roulette {
    constructor() {
        this.balance = 1000;
        this.currentBets = [];
    }

    addBet(selection, amount) {
        if (amount > this.balance) {
            alert("Bakiye yetersiz!");
            return false;
        }
        this.balance -= amount;
        this.currentBets.push({ selection: selection, amount: amount });
        return true;
    }

    spinLogic() {
        this.lastWinningNumber = Math.floor(Math.random() * 37);
        return this.lastWinningNumber;
    }

    checkAllBets() {
        const result = this.lastWinningNumber;
        let totalWin = 0;

        this.currentBets.forEach(bet => {
            let winMultiplier = 0;
            const guess = bet.selection;

            if (typeof guess === 'number' && guess === result) {
                winMultiplier = 36;
            }
            else if (result !== 0 && typeof guess === 'string') {
                const isRed = RED_NUMBERS.includes(result);
                const isEven = result % 2 === 0;

                if ((guess === 'RED' && isRed) || (guess === 'BLACK' && !isRed) || (guess === 'EVEN' && isEven) || (guess === 'ODD' && !isEven)) {
                    winMultiplier = 2;
                }
                else if ((guess === '1ST12' && result >= 1 && result <= 12) || (guess === '2ND12' && result >= 13 && result <= 24) || (guess === '3RD12' && result >= 25 && result <= 36)) {
                    winMultiplier = 3;
                }
            }
            totalWin += (bet.amount * winMultiplier);
        });

        this.balance += totalWin;
        return { totalWin: totalWin, resultNum: result };
    }

    clearBets() { this.currentBets = []; }
}

// --- GLOBAL DEĞİŞKENLER ---
const myGame = new Roulette();
let currentRotation = 0;
let activeChipMultiplier = 1;

// --- SAYFA YÜKLENİNCE ---
window.onload = function() {
    createWheel();
    updateUI();
    
    // Öğreticiyi Başlat (Yarım saniye gecikmeli)
    setTimeout(() => {
        startTutorial();
    }, 500);
};

// --- ARAYÜZ FONKSİYONLARI ---

function selectChip(multiplier) {
    activeChipMultiplier = multiplier;
    document.querySelectorAll('.chip-select').forEach(el => el.classList.remove('selected-chip'));
    document.querySelector(`.chip-${multiplier}`).classList.add('selected-chip');
}

function placeBetOnTable(selection, btnElement) {
    const baseUnit = parseInt(document.getElementById('baseUnitInput').value);
    if(isNaN(baseUnit) || baseUnit < 1) { alert("Geçerli birim fiyat girin."); return; }
    const betAmount = baseUnit * activeChipMultiplier;

    if (myGame.addBet(selection, betAmount)) {
        addVisualChip(btnElement, activeChipMultiplier);
        updateUI();
    }
}

function addVisualChip(targetBtn, multiplier) {
    const chip = document.createElement('div');
    chip.className = `placed-chip chip-${multiplier}`;
    chip.innerText = multiplier + 'x';
    const randomX = Math.floor(Math.random() * 40) + 10;
    const randomY = Math.floor(Math.random() * 40) + 10;
    chip.style.left = randomX + '%';
    chip.style.top = randomY + '%';
    targetBtn.appendChild(chip);
}

function clearTableBets() {
    myGame.balance += myGame.currentBets.reduce((a, b) => a + b.amount, 0);
    myGame.clearBets();
    document.querySelectorAll('.placed-chip').forEach(el => el.remove());
    updateUI();
}

function updateUI() {
    document.getElementById('balanceDisplay').innerText = myGame.balance;
    const totalBet = myGame.currentBets.reduce((sum, bet) => sum + bet.amount, 0);
    document.getElementById('totalBetDisplay').innerText = totalBet;
}

function startGame() {
    if (myGame.currentBets.length === 0) { alert("Lütfen bahis yapın!"); return; }
    const spinBtn = document.getElementById('spinButton');
    const wheel = document.getElementById('rouletteWheel');
    const overlay = document.getElementById('winnerOverlay');
    const winnerText = document.getElementById('winnerText');

    spinBtn.disabled = true;
    overlay.classList.add('hidden');

    const winningNum = myGame.spinLogic();
    const winIndex = WHEEL_NUMBERS.indexOf(winningNum);
    const pieceAngle = 360 / 37;
    const winningAngle = winIndex * pieceAngle + (pieceAngle / 2);
    const targetRotationInCircle = (360 - winningAngle);
    const currentMod = currentRotation % 360;
    let distance = (targetRotationInCircle - currentMod + 360) % 360;
    const extraSpins = 360 * 5;
    const newTotalRotation = currentRotation + extraSpins + distance;

    wheel.style.transform = `rotate(${newTotalRotation}deg)`;
    currentRotation = newTotalRotation;

    setTimeout(() => {
        const resultData = myGame.checkAllBets();
        let color = '#388e3c';
        if(RED_NUMBERS.includes(resultData.resultNum)) color = '#d32f2f';
        else if(resultData.resultNum !== 0) color = '#212121';
        
        winnerText.style.backgroundColor = color;
        winnerText.innerText = resultData.resultNum;
        overlay.classList.remove('hidden');
        
        const statusMsg = document.getElementById('statusMessage');
        if (resultData.totalWin > 0) statusMsg.innerHTML = `KAZANDINIZ! <b style="color:#f1c40f">${resultData.totalWin}</b> Puan`;
        else statusMsg.innerText = "Kaybettiniz.";

        myGame.clearBets();
        document.querySelectorAll('.placed-chip').forEach(el => el.remove());
        updateUI();
        spinBtn.disabled = false;
    }, 4000);
}

function createWheel() {
    const wheel = document.getElementById('rouletteWheel');
    wheel.innerHTML = ''; 
    const textRadius = 125; 
    WHEEL_NUMBERS.forEach((num, index) => {
        const slice = document.createElement('div');
        slice.className = 'number-text';
        const theta = index * SLICE_ANGLE + (SLICE_ANGLE / 2);
        slice.style.transform = `rotate(${theta}deg) translateY(-${textRadius}px)`;
        const span = document.createElement('span');
        span.innerText = num;
        span.className = 'number-span';
        slice.appendChild(span);
        wheel.appendChild(slice);
    });
    let gradient = 'conic-gradient(';
    WHEEL_NUMBERS.forEach((num, index) => {
        let color = '#388e3c';
        if (RED_NUMBERS.includes(num)) color = '#d32f2f';
        else if (num !== 0) color = '#212121';
        gradient += `${color} ${index * SLICE_ANGLE}deg ${(index + 1) * SLICE_ANGLE}deg, `;
    });
    wheel.style.background = gradient.slice(0, -2) + ')';
}

// --- TUTORIAL (Driver.js) ---
function startTutorial() {
    const driver = window.driver.js.driver;
    
    const driverObj = driver({
        showProgress: true,
        allowClose: true,
        nextBtnText: 'İleri >',
        prevBtnText: '< Geri',
        doneBtnText: 'Oyuna Başla!',
        
        steps: [
            { 
                element: '.game-area', 
                popover: { 
                    title: 'Casino Royale\'e Hoşgeldiniz!', 
                    description: 'Rulet oyununun nasıl oynandığını öğrenmek için kısa bir tura ne dersiniz?',
                    side: "left", 
                    align: 'start' 
                } 
            },
            { 
                element: '#tutorial-step-1', 
                popover: { 
                    title: '1. Adım: Birim Fiyat', 
                    description: 'Buraya temel bahis miktarınızı girin. Örneğin 10 yazarsanız, x1 çipi 10 puan değerinde olur.',
                    side: "bottom", 
                    align: 'start' 
                } 
            },
            { 
                element: '#tutorial-step-2', 
                popover: { 
                    title: '2. Adım: Çip Katlayıcı', 
                    description: 'Risk almak ister misiniz? Buradan x2, x5 veya x100 gibi katlayıcıları seçebilirsiniz.',
                    side: "bottom", 
                    align: 'start' 
                } 
            },
            { 
                element: '#tutorial-step-3', 
                popover: { 
                    title: '3. Adım: Bahis Masası', 
                    description: 'Seçtiğiniz çipleri masadaki sayıların üzerine tıklayarak yerleştirin. İstediğiniz kadar sayıya oynayabilirsiniz!',
                    side: "left", 
                    align: 'start' 
                } 
            },
            { 
                element: '#spinButton', 
                popover: { 
                    title: '4. Adım: Çevir!', 
                    description: 'Bahislerinizi koyduktan sonra bu butona basın ve şansınızı deneyin. Bol şans!',
                    side: "top", 
                    align: 'center' 
                } 
            },
            // --- YENİ EKLENEN KURAL KARTI ---
            { 
                element: '#tutorial-step-3', // Masayı tekrar göster
                popover: { 
                    title: '📜 Oyun Kuralları ve Kazançlar', 
                    // HTML İçerikli Liste
                    description: `
                        <ul style="margin: 0; padding-left: 20px; text-align: left;">
                            <li style="margin-bottom:5px;"><b>Tek Sayı (Örn: 5):</b> Bahsin 36 Katı (x36)</li>
                            <li style="margin-bottom:5px;"><b>12'li Gruplar (1st 12):</b> Bahsin 3 Katı (x3)</li>
                            <li style="margin-bottom:5px;"><b>Renk / Tek-Çift:</b> Bahsin 2 Katı (x2)</li>
                        </ul>
                        <p style="margin-top:10px; font-size:12px; font-style:italic;">Dikkat: Yeşil 0 gelirse dış bahisler (Renk, Tek/Çift) kaybeder!</p>
                    `,
                    side: "left", 
                    align: 'center' 
                } 
            }
        ]
    });

    driverObj.drive();
}