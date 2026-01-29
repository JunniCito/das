/* CONFIGURACIÓN */
const DB_KEY = 'amor_final_v6';
let state = JSON.parse(localStorage.getItem(DB_KEY)) || { 
    name: '', step: 0, games: [false, false, false, false] 
};
const bgMusic = document.getElementById('bgMusic');
bgMusic.volume = 0.5;

/* INICIO */
document.addEventListener('DOMContentLoaded', () => {
    initHeartRain();
    restoreSession();
});

function restoreSession() {
    if (state.name) document.getElementById('displayName').innerText = state.name;
    updateProgressUI();
    if (checkAllGamesCompleted() && state.step < 4) state.step = 4;
    
    const screens = ['screen-login', 'screen-welcome', 'screen-rules', 'screen-games', 'screen-box', 'screen-final'];
    showScreen(screens[state.step] || 'screen-login');

    // Intentar reproducir música si ya se logueó
    if(state.step > 0) {
        // Promesa para evitar error si el navegador bloquea
        bgMusic.play().then(() => {
             document.getElementById('muteBtn').innerHTML = '<i class="fa-solid fa-volume-high"></i>';
        }).catch(() => {
            console.log("Esperando interacción para música");
        });
    }
}

function showScreen(id) {
    document.querySelectorAll('.screen').forEach(s => s.classList.remove('active'));
    document.getElementById(id).classList.add('active');
}

function saveState() {
    localStorage.setItem(DB_KEY, JSON.stringify(state));
}

/* LOGIN */
function attemptLogin() {
    const inputs = ['inputName', 'inputDNI', 'inputDate', 'inputBfName', 'inputLove'];
    const isValid = inputs.every(id => document.getElementById(id).value.trim() !== '');
    
    if (!isValid) {
        const error = document.getElementById('errorMsg');
        error.style.display = 'block';
        const card = document.querySelector('.main-card');
        card.animate([{ transform: 'translateX(0)' }, { transform: 'translateX(-5px)' }, { transform: 'translateX(5px)' }, { transform: 'translateX(0)' }], { duration: 300 });
        return;
    }

    state.name = document.getElementById('inputName').value.trim();
    state.step = 1;
    saveState();

    document.getElementById('displayName').innerText = state.name;
    showScreen('screen-welcome');
    triggerConfetti();

    // ACTIVAR MÚSICA
    bgMusic.play().then(() => {
        document.getElementById('muteBtn').innerHTML = '<i class="fa-solid fa-volume-high"></i>';
    });
}

function toggleMute() {
    if (bgMusic.paused) {
        bgMusic.play();
        document.getElementById('muteBtn').innerHTML = '<i class="fa-solid fa-volume-high"></i>';
    } else {
        bgMusic.pause();
        document.getElementById('muteBtn').innerHTML = '<i class="fa-solid fa-volume-xmark"></i>';
    }
}

/* JUEGOS */
function goToRules() { state.step = 2; saveState(); showScreen('screen-rules'); }
function goToGames() { state.step = 3; saveState(); showScreen('screen-games'); }

function markGame(num) {
    state.games[num - 1] = true;
    saveState();
    
    setTimeout(() => {
        updateProgressUI();
        if (checkAllGamesCompleted()) {
             triggerConfetti();
            setTimeout(() => {
                state.step = 4;
                saveState();
                showScreen('screen-box');
            }, 1000);
        }
    }, 500);
}

function updateProgressUI() {
    const completed = state.games.filter(g => g).length;
    document.getElementById('progressBar').style.width = (completed * 25) + '%';
    document.getElementById('progressText').innerText = (completed * 25) + '% Completado';
    state.games.forEach((done, i) => {
        if(done) document.getElementById(`game${i+1}`).classList.add('completed');
    });
}

function checkAllGamesCompleted() { return state.games.every(g => g); }

/* REGALO */
function openGift() {
    const box = document.querySelector('.gift-box');
    box.classList.remove('animate-bounce');
    box.classList.add('gift-opening');
    triggerConfetti();

    setTimeout(() => {
        state.step = 5;
        saveState();
        showScreen('screen-final');
        triggerConfetti();
    }, 1200);
}

function resetAll() {
    if(confirm("¿Empezar de nuevo?")) {
        localStorage.removeItem(DB_KEY);
        location.reload();
    }
}

/* EFECTOS */
function triggerConfetti() {
    confetti({ particleCount: 100, spread: 70, origin: { y: 0.6 }, colors: ['#e84393', '#d63031'] });
}

function initHeartRain() {
    const container = document.getElementById('heartRainContainer');
    const emojis = ['❤️', '💖', '💕', '🌹'];
    setInterval(() => {
        const heart = document.createElement('div');
        heart.classList.add('heart-rain');
        heart.innerText = emojis[Math.floor(Math.random() * emojis.length)];
        heart.style.left = Math.random() * 100 + 'vw';
        heart.style.fontSize = (Math.random() * 20 + 10) + 'px';
        heart.style.animationDuration = (Math.random() * 3 + 3) + 's';
        container.appendChild(heart);
        setTimeout(() => heart.remove(), 6000);
    }, 300);
}