// Initial Seed Votes (starts at 0 so users can build count cleanly)
const SEED_VOTES = {
    kake: 0,
    mocha: 0,
    bbq: 0,
    hazelnut: 0
};

// Application State
let state = {
    theme: 'sunset', // default theme
    votes: { ...SEED_VOTES },
    lastVoted: null // tracks the most recently clicked option
};

// LocalStorage Keys
const STORAGE_KEYS = {
    THEME: 'sat4_theme',
    VOTES: 'sat4_votes_data',
    LAST_VOTED: 'sat4_last_voted'
};

// Load State from LocalStorage
function loadState() {
    const savedTheme = localStorage.getItem(STORAGE_KEYS.THEME);
    if (savedTheme) {
        state.theme = savedTheme;
    }

    const savedVotes = localStorage.getItem(STORAGE_KEYS.VOTES);
    if (savedVotes) {
        state.votes = JSON.parse(savedVotes);
    } else {
        localStorage.setItem(STORAGE_KEYS.VOTES, JSON.stringify(state.votes));
    }

    const savedLastVoted = localStorage.getItem(STORAGE_KEYS.LAST_VOTED);
    if (savedLastVoted) {
        state.lastVoted = savedLastVoted;
    }
}

// Save State to LocalStorage
function saveVotesState() {
    localStorage.setItem(STORAGE_KEYS.VOTES, JSON.stringify(state.votes));
    localStorage.setItem(STORAGE_KEYS.LAST_VOTED, state.lastVoted || '');
}

// Apply Theme
function applyTheme(themeName) {
    state.theme = themeName;
    localStorage.setItem(STORAGE_KEYS.THEME, themeName);

    // Remove existing themes
    document.body.classList.remove('theme-mocha', 'theme-neon', 'theme-hazelnut', 'theme-light');

    // Add selected theme if not default 'sunset'
    if (themeName !== 'sunset') {
        document.body.classList.add(`theme-${themeName}`);
    }

    // Update active theme button styling
    document.querySelectorAll('.theme-btn').forEach(btn => {
        if (btn.dataset.theme === themeName) {
            btn.classList.add('active');
        } else {
            btn.classList.remove('active');
        }
    });
}

// Calculate and Update Results UI
function updateResultsUI() {
    const totalVotes = Object.values(state.votes).reduce((a, b) => a + b, 0);
    document.getElementById('total-votes-count').textContent = totalVotes;

    Object.keys(state.votes).forEach(optionKey => {
        const count = state.votes[optionKey];
        const percentage = totalVotes > 0 ? ((count / totalVotes) * 100).toFixed(1) : '0.0';

        // Update count numbers
        const countEl = document.getElementById(`count-${optionKey}`);
        if (countEl) countEl.textContent = `${count} votes`;

        // Update percentages
        const percentEl = document.getElementById(`percent-${optionKey}`);
        if (percentEl) percentEl.textContent = `${percentage}%`;

        // Update progress bar fills
        const fillEl = document.getElementById(`fill-${optionKey}`);
        if (fillEl) fillEl.style.width = `${percentage}%`;

        // Show/hide user's vote marker
        const markerEl = document.getElementById(`marker-${optionKey}`);
        if (markerEl) {
            if (state.lastVoted === optionKey) {
                markerEl.style.display = 'inline-block';
                markerEl.textContent = 'Last Voted';
            } else {
                markerEl.style.display = 'none';
            }
        }

        // Keep voting buttons active so anyone can click them repeatedly
        const voteBtn = document.getElementById(`btn-${optionKey}`);
        if (voteBtn) {
            voteBtn.disabled = false;
            voteBtn.innerHTML = 'Vote';
            voteBtn.classList.remove('voted');
            voteBtn.style.opacity = '1';
            voteBtn.style.cursor = 'pointer';
        }
    });

    // Always show reset button container if there is at least one vote
    const resetContainer = document.getElementById('reset-container');
    if (resetContainer) {
        resetContainer.style.display = totalVotes > 0 ? 'flex' : 'none';
    }
}

// Vote for an option (unlocked)
function castVote(optionKey) {
    state.lastVoted = optionKey;
    state.votes[optionKey] += 1;

    saveVotesState();
    updateResultsUI();
    triggerConfetti();
}

// Reset all votes back to 0
function resetVote() {
    if (!confirm('Are you sure you want to reset all poll votes to 0?')) return;

    state.votes = {
        kake: 0,
        mocha: 0,
        bbq: 0,
        hazelnut: 0
    };
    state.lastVoted = null;

    saveVotesState();
    updateResultsUI();
}

// --- Canvas Confetti Particle System ---
let animationFrameId = null;
function triggerConfetti() {
    const canvas = document.getElementById('confetti-canvas');
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;

    // Handle resize
    window.addEventListener('resize', () => {
        canvas.width = window.innerWidth;
        canvas.height = window.innerHeight;
    });

    const colors = [
        '#ff6b35', // orange
        '#f7b731', // yellow
        '#ff007f', // pink
        '#00ffff', // cyan
        '#8b5a2b', // gold/brown
        '#20b2aa'  // teal
    ];

    const particles = [];
    const particleCount = 120;

    for (let i = 0; i < particleCount; i++) {
        particles.push({
            x: canvas.width / 2,
            y: canvas.height + 20, // Start from bottom center
            radius: Math.random() * 4 + 3,
            color: colors[Math.floor(Math.random() * colors.length)],
            vx: (Math.random() - 0.5) * 15,
            vy: -Math.random() * 15 - 10, // Shoot upwards
            gravity: 0.3,
            rotation: Math.random() * 360,
            rotationSpeed: Math.random() * 10 - 5,
            opacity: 1,
            decay: Math.random() * 0.015 + 0.01
        });
    }

    if (animationFrameId) {
        cancelAnimationFrame(animationFrameId);
    }

    function animate() {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        let active = false;

        particles.forEach(p => {
            if (p.opacity <= 0) return;

            active = true;
            p.x += p.vx;
            p.y += p.vy;
            p.vy += p.gravity;
            p.rotation += p.rotationSpeed;
            p.opacity -= p.decay;

            ctx.save();
            ctx.translate(p.x, p.y);
            ctx.rotate((p.rotation * Math.PI) / 180);
            ctx.fillStyle = p.color;
            ctx.globalAlpha = p.opacity;
            
            // Draw rectangle/confetti flake
            ctx.fillRect(-p.radius, -p.radius, p.radius * 2, p.radius * 1.5);
            ctx.restore();
        });

        if (active) {
            animationFrameId = requestAnimationFrame(animate);
        } else {
            ctx.clearRect(0, 0, canvas.width, canvas.height);
        }
    }

    animate();
}

// Document Load Initializer
document.addEventListener('DOMContentLoaded', () => {
    loadState();
    applyTheme(state.theme);
    updateResultsUI();



    // Attach Vote Buttons
    document.querySelectorAll('.vote-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            const optionKey = btn.dataset.option;
            castVote(optionKey);
        });
    });

    // Attach Reset Button
    const resetBtn = document.getElementById('reset-btn');
    if (resetBtn) {
        resetBtn.addEventListener('click', resetVote);
    }
});
