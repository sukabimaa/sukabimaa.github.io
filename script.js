// --- 1. kONFIGURASI DAN DATA ---
const canvas = document.getElementById('tetris');
const context = canvas.getContext('2d');
const BLOCK_SIZE = 32;
canvas.width = BLOCK_SIZE * 10;
canvas.height = BLOCK_SIZE * 20;

let board = Array.from({ length: 20 }, () => Array(10).fill(0));

const SHAPES = {
    'I': [[1, 1, 1, 1]],
    'J': [[1, 0, 0], [1, 1, 1]],
    'L': [[0, 0, 1], [1, 1, 1]],
    'O': [[1, 1], [1, 1]],
    'S': [[0, 1, 1], [1, 1, 0]],
    'T': [[0, 1, 0], [1, 1, 1]],
    'Z': [[1, 1, 0], [0, 1, 1]]
};

const blockImages = {
    'I': 'assets/i_block.png', 'J': 'assets/j_block.png', 'L': 'assets/l_block.png',
    'O': 'assets/o_block.png', 'S': 'assets/s_block.png', 'T': 'assets/t_block.png', 'Z': 'assets/z_block.png'
};

const loadedImages = {};
for (let key in blockImages) {
    const img = new Image();
    img.src = blockImages[key];
    loadedImages[key] = img;
}

const bgGame = new Image();
bgGame.src = "assets/background/space_bg.png";

let activeBlock = { x: 4, y: 0, shape: SHAPES['O'], type: 'O' };
let gameLoop = null;
let gameOver = false;
let gamePaused = false;
let soundOn = true;
let highScore = localStorage.getItem("highScore") || 0;
let leaderboard = JSON.parse(localStorage.getItem("leaderboard")) || [];

let playerName = localStorage.getItem("playerName") || "";

const bgMusic = new Audio("assets/sounds/music/background.mp3");

bgMusic.loop = true;
bgMusic.volume = 0.4;

const menuMusic = new Audio("assets/sounds/music/menu.mp3");

menuMusic.loop = true;
menuMusic.volume = 0.4;

function stopAllMusic() {
    
    bgMusic.pause();
    bgMusic.currentTime = 0;
    
    menuMusic.pause();
    menuMusic.currentTime = 0;
    
}

// ===== SOUND EFFECT =====
const moveSound = new Audio("assets/sounds/effects/move.mp3");
const rotateSound = new Audio("assets/sounds/effects/rotate.mp3");
const dropSound = new Audio("assets/sounds/effects/drop.mp3");
const clearSound = new Audio("assets/sounds/effects/clear.mp3");
const gameOverSound = new Audio("assets/sounds/effects/gameover.mp3");
const buttonSound = new Audio("assets/sounds/effects/click.mp3");
buttonSound.load();

// Volume efek suara
moveSound.volume = 0.5;
rotateSound.volume = 0.5;
dropSound.volume = 0.6;
clearSound.volume = 0.7;
gameOverSound.volume = 0.8;
buttonSound.volume = 0.5;

let score = 0;
let level = 1;
let lines = 0;

function getDropSpeed() {

    switch(level){

        case 1: return 600;
        case 2: return 560;
        case 3: return 520;
        case 4: return 460;
        case 5: return 400;
        case 6: return 340;
        case 7: return 290;
        case 8: return 250;
        case 9: return 220;
        default: return 180;

    }

}

// --- 2. FUNGSI LOGIKA DAN ANIMASI ---
function resetBalok() {
    const types = Object.keys(SHAPES);
    const type = types[Math.floor(Math.random() * types.length)];
    activeBlock.type = type;
    activeBlock.shape = SHAPES[type];
    activeBlock.x = 4;
    activeBlock.y = 0;
}

function cekTabrakan(newX, newY, shape) {
    for (let y = 0; y < shape.length; y++) {
        for (let x = 0; x < shape[y].length; x++) {
            if (shape[y][x] !== 0) {
                let boardY = newY + y;
                let boardX = newX + x;
                // Cek batas dinding dan jika sudah ada balok di board
                if (boardX < 0 || boardX >= 10 || boardY >= 20 || (boardY >= 0 && board[boardY][boardX] !== 0)) {
                    return true;
                }
            }
        }
    }
    return false;
}

function drop() {
    if (!cekTabrakan(activeBlock.x, activeBlock.y + 1, activeBlock.shape)) {
        activeBlock.y++;
    } else {
        // Jika menabrak, kunci ke board
        activeBlock.shape.forEach((row, y) => {
    row.forEach((val, x) => {
        if (val) {
            board[activeBlock.y + y][activeBlock.x + x] = activeBlock.type;
        }
    });
});

clearLines();

resetBalok();

if (cekTabrakan(activeBlock.x, activeBlock.y, activeBlock.shape)) {
    
    gameOver = true;

clearInterval(gameLoop);
gameLoop = null;

if (soundOn) {
    bgMusic.pause();
    gameOverSound.currentTime = 0;
    gameOverSound.play();
}

saveScore();

// tampilkan skor di panel Game Over
document.getElementById("gameover-score").textContent = score;

// tampilkan panel Game Over
document.getElementById("gameover-menu").classList.remove("hidden");

return;
}
    }
    function clearLines() {
    
    for (let y = board.length - 1; y >= 0; y--) {
        
        if (board[y].every(cell => cell !== 0)) {
            
            board.splice(y, 1);
            
            board.unshift(Array(10).fill(0));
            
            if (soundOn) {
    clearSound.currentTime = 0;
    clearSound.play();
}
            
            score += 100;

const scoreText = document.getElementById("score");
if (scoreText) {
    scoreText.textContent = score;
}
if (score > highScore) {
    
    highScore = score;
    
    localStorage.setItem("highScore", highScore);
    
}

            y++;
            
        }
        
    }
    
}
    draw();
}

function draw() {
    context.clearRect(0, 0, canvas.width, canvas.height);

    board.forEach((row, y) => {
        row.forEach((type, x) => {
            if (type !== 0) context.drawImage(
    loadedImages[type],
    x * BLOCK_SIZE,
    y * BLOCK_SIZE,
    BLOCK_SIZE,
    BLOCK_SIZE
);
        });
    });
    const img = loadedImages[activeBlock.type];
    activeBlock.shape.forEach((row, y) => {
        row.forEach((val, x) => {
            if (val) context.drawImage(
    img,
    (activeBlock.x + x) * BLOCK_SIZE,
    (activeBlock.y + y) * BLOCK_SIZE,
    BLOCK_SIZE,
    BLOCK_SIZE
);
        });
    });
}

function pauseGame() {
    
    playButtonSound();
    
    if (gameOver) return;
    
    const pauseMenu = document.getElementById("pause-menu");
    
    if (gameLoop) {
        
        clearInterval(gameLoop);
        gameLoop = null;
        
        pauseMenu.classList.remove("hidden");
        
    } else {
        
        gameLoop = setInterval(drop, getDropSpeed());
        
        pauseMenu.classList.add("hidden");
        
    }
    
}

function startGame() {
    
    playButtonSound();
    
    if (soundOn) {
    menuMusic.pause();
    menuMusic.currentTime = 0;
    
    bgMusic.currentTime = 0;
    bgMusic.play();
}
    
    document.getElementById('main-menu').classList.add('hidden');
    document.getElementById('game-ui').classList.remove('hidden');
    document.getElementById("gameover-menu").classList.add("hidden");
    gameOver = false;

score = 0;

const scoreText = document.getElementById("score");
if (scoreText) {
    scoreText.textContent = "0";
}

if (gameLoop) {
    clearInterval(gameLoop);
}
// reset papan
board = Array.from(
    { length: 20 },
    () => Array(10).fill(0)
);

// buat balok baru
resetBalok();

// gambar ulang
draw();

gameLoop = setInterval(drop, getDropSpeed());
if (soundOn) {
    bgMusic.play();
}
}
function restartGame() {
    
    playButtonSound();
    
    document.getElementById("gameover-menu").classList.add("hidden");
    
    // hentikan game lama
    if (gameLoop) {
        clearInterval(gameLoop);
        gameLoop = null;
    }


    // reset papan
    board = Array.from(
        { length: 20 },
        () => Array(10).fill(0)
    );


    // reset kondisi game
    gameOver = false;


    // reset skor kalau ada
    score = 0;

    const scoreText = document.getElementById("score");
    if (scoreText) {
        scoreText.textContent = "0";
    }


    // buat balok baru
    resetBalok();


    // sembunyikan pause menu
    const pauseMenu = document.getElementById("pause-menu");
    if (pauseMenu) {
        pauseMenu.classList.add("hidden");
    }


    // mulai ulang timer
gameLoop = setInterval(drop, getDropSpeed());

// gambar ulang
draw();

// hidupkan lagi musik
if (soundOn) {
    
    stopAllMusic();
    
    bgMusic.currentTime = 0;
    bgMusic.play();
    
}

gamePaused = false;
}

// --- 3. ANIMASI BINTANG ---
function createStars() {
    const container = document.querySelector('.stars-container');
    if (!container) return;
    for (let i = 0; i < 40; i++) {
        const star = document.createElement('div');
        star.className = 'star';
        star.style.left = Math.random() * 100 + 'vw';
        star.style.top = Math.random() * 100 + 'vh';
        star.style.animationDuration = (Math.random() * 3 + 2) + 's';
        container.appendChild(star);
    }
}
createStars();

// --- 4. NAVIGASI LAINNYA ---
function closePanel(id) {
    
    playButtonSound();
    
    document.getElementById(id).classList.add('hidden'); document.getElementById('main-menu').classList.remove('hidden'); }
function showLeaderboard() {
    
    playButtonSound();
    
    leaderboard = JSON.parse(localStorage.getItem("leaderboard")) || [];
    
    document.getElementById("main-menu").classList.add("hidden");
    
    document.getElementById("leaderboard-panel").classList.remove("hidden");
    
    const scoreList = document.getElementById("score-list");
    
    scoreList.innerHTML = "";
    
    leaderboard.forEach((nilai, index) => {
        
        let medal = "";
        
        if (index === 0) medal = "🥇 ";
        else if (index === 1) medal = "🥈 ";
        else if (index === 2) medal = "🥉 ";
        else medal = (index + 1) + ". ";
        
        scoreList.innerHTML += `
<div style="
display:flex;
justify-content:space-between;
align-items:center;
margin:8px 0;
padding:10px 14px;
background:rgba(255,255,255,.08);
border-radius:12px;
color:#fff;
font-weight:bold;
">
    <span>${medal}${nilai.name}</span>
    <span>${nilai.score}</span>
</div>`;
        
    });
    
}
function showSettings() {
    
    playButtonSound();
    
    document.getElementById('main-menu').classList.add('hidden'); document.getElementById('settings-panel').classList.remove('hidden'); }
function showAbout() {
    
    playButtonSound();
    
    document.getElementById('main-menu').classList.add('hidden'); document.getElementById('about-panel').classList.remove('hidden'); }
// --- FUNGSI KONTROL (Letakkan di paling bawah script.js) ---

function geserKiri() {
    if (!cekTabrakan(activeBlock.x - 1, activeBlock.y, activeBlock.shape)) {
        activeBlock.x--;

if (soundOn) {
    moveSound.currentTime = 0;
    moveSound.play();
}

draw(); // Gambar ulang segera setelah posisi berubah
    }
}

function geserKanan() {
    if (!cekTabrakan(activeBlock.x + 1, activeBlock.y, activeBlock.shape)) {
        activeBlock.x++;

if (soundOn) {
    moveSound.currentTime = 0;
    moveSound.play();
}

draw(); // Gambar ulang segera setelah posisi berubah
    }
}

function putarBalok() {
    
    let rotatedShape = activeBlock.shape[0].map((val, index) =>
        activeBlock.shape.map(row => row[index]).reverse()
    );
    
    
    // coba posisi normal
    if (!cekTabrakan(activeBlock.x, activeBlock.y, rotatedShape)) {
        
        activeBlock.shape = rotatedShape;
        
    }
    
    // jika mentok kanan, geser kiri 1 kotak
    else if (!cekTabrakan(activeBlock.x - 1, activeBlock.y, rotatedShape)) {
    
    activeBlock.x--;
    activeBlock.shape = rotatedShape;
    
}

else if (!cekTabrakan(activeBlock.x - 2, activeBlock.y, rotatedShape)) {
    
    activeBlock.x -= 2;
    activeBlock.shape = rotatedShape;
    
}

else if (!cekTabrakan(activeBlock.x + 1, activeBlock.y, rotatedShape)) {
    
    activeBlock.x++;
    activeBlock.shape = rotatedShape;
    
}

else if (!cekTabrakan(activeBlock.x + 2, activeBlock.y, rotatedShape)) {
    
    activeBlock.x += 2;
    activeBlock.shape = rotatedShape;
    
}
    
    else {
        return;
    }
    
    if (soundOn) {
        rotateSound.currentTime = 0;
        rotateSound.play();
    }
    
    draw();
    
}
function turunCepat() {
    
    while (!cekTabrakan(activeBlock.x, activeBlock.y + 1, activeBlock.shape)) {
        activeBlock.y++;
    }
    
    if (soundOn) {
        dropSound.currentTime = 0;
        dropSound.play();
    }
    
    drop();
    
}
// --- KONFIGURASI SENSOR SENTUH (Letakkan ini di paling bawah script.js) ---
let startX, startY;
let lastMoveX = 0;

document.addEventListener('touchstart', (e) => {
    
    startX = e.touches[0].clientX;
    startY = e.touches[0].clientY;
    
    lastMoveX = startX;
    
});

document.addEventListener('touchmove', (e) => {
    
    let currentX = e.touches[0].clientX;
    
    if (currentX - lastMoveX > 60) {
        
        geserKanan();
        
        lastMoveX = currentX;
        
    }
    
    else if (lastMoveX - currentX > 70) {
        
        geserKiri();
        
        lastMoveX = currentX;
        
    }
    
});

document.addEventListener('touchend', (e) => {
    let endX = e.changedTouches[0].clientX;
    let endY = e.changedTouches[0].clientY;
    
    let diffX = endX - startX;
    let diffY = endY - startY;

    // Logika: Jika gerakan sangat kecil, anggap sebagai Tap (Putar Balok)
    if (Math.abs(diffX) < 30 && Math.abs(diffY) < 30) {
        putarBalok(); 
    } 
    // Jika gerakan horizontal lebih besar
else if (Math.abs(diffX) > Math.abs(diffY)) {
    
    if (diffX > 30) {
        geserKanan();
    }
    else if (diffX < -30) {
        geserKiri();
    }
    
}
// Jika gerakan vertikal lebih besar
else {
    
    if (diffY > 30) {
        turunCepat();
    }
    
}

});
function backToMenu() {
    
    playButtonSound();
    
    // hentikan semua musik dulu
    stopAllMusic();
    
    // tunggu sebentar lalu hidupkan musik menu
    setTimeout(() => {
        if (soundOn) {
            menuMusic.play();
        }
    }, 100);
    
    clearInterval(gameLoop);
    gameLoop = null;
    
    gamePaused = true;
    
    document.getElementById("pause-menu").classList.add("hidden");
    
    document.getElementById("game-ui").classList.add("hidden");
    
    document.getElementById("main-menu").classList.remove("hidden");
    
}
function continueGame() {
    
    playButtonSound();
    
    if (soundOn) {
    
    stopAllMusic();
    
    bgMusic.currentTime = 0;
    bgMusic.play();
    
}
    
    document.getElementById('main-menu').classList.add('hidden');
    document.getElementById('game-ui').classList.remove('hidden');
    
    gameOver = false;
    gamePaused = false;
    
    if (gameLoop) {
        clearInterval(gameLoop);
    }
    
    gameLoop = setInterval(drop, getDropSpeed());
    
}
function toggleSound() {
    
    soundOn = !soundOn;
    
    const btn = document.getElementById("sound-btn");
    
    if (soundOn) {
        
        btn.textContent = "Musik : ON";
        
        // hidupkan musik sesuai kondisi
        if (document.getElementById("game-ui").classList.contains("hidden")) {
            
            menuMusic.play();
            
        } else {
            
            bgMusic.play();
            
        }
        
    } else {
        
        btn.textContent = "Musik : OFF";
        
        // matikan semua musik
        stopAllMusic();
        
    }
    
}
function saveScore() {
    
    leaderboard = JSON.parse(localStorage.getItem("leaderboard")) || [];
    
    console.log("Nama:", playerName);
    console.log("Score:", score);
    
    leaderboard.push({
        name: playerName,
        score: score
    });
    
    leaderboard.sort((a, b) => b.score - a.score);
    
    leaderboard = leaderboard.slice(0, 10);
    
    localStorage.setItem("leaderboard", JSON.stringify(leaderboard));
    
    console.log(leaderboard);
    
}
function savePlayerName() {
    
    const input = document.getElementById("player-name");
    
    playerName = input.value.trim();
    
    if (playerName === "") {
        alert("Masukkan nama terlebih dahulu!");
        return;
    }
    
    localStorage.setItem("playerName", playerName);
    
    console.log("Nama tersimpan:", playerName);
    
    document.getElementById("name-panel").classList.add("hidden");
    
    document.getElementById("main-menu").classList.remove("hidden");
    
}

function playButtonSound() {
    
    if (!soundOn) return;
    
    buttonSound.currentTime = 0;
    buttonSound.play();
    
}

window.onload = function() {
    
    if (playerName === "") {
        
        document.getElementById("main-menu").classList.add("hidden");
        
        document.getElementById("name-panel").classList.remove("hidden");
        
    } else {
        
        document.getElementById("name-panel").classList.add("hidden");
        
        document.getElementById("main-menu").classList.remove("hidden");
        
    }
    
};
document.addEventListener("click", function startMenuMusic() {
    
    if (soundOn) {
        
        stopAllMusic();
        
        menuMusic.play();
        
    }
    
}, { once: true });
if ("serviceWorker" in navigator) {
    window.addEventListener("load", () => {
        navigator.serviceWorker.register("./sw.js")
            .then(() => console.log("Service Worker berhasil didaftarkan"))
            .catch(err => console.log("Service Worker gagal:", err));
    });
}