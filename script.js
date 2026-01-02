// ===== CONFIGURATION DU CTF =====
const PASSWORDS = {
    '1': 'bandit0',
    '2': 'findme123', 
    '3': 'grepMaster',
    '4': 'base64Decode',
    '5': 'hexToText'
};

const LEVEL_POINTS = {
    '1': 100,
    '2': 150,
    '3': 200,
    '4': 250,
    '5': 300
};

// ===== INITIALISATION =====
document.addEventListener('DOMContentLoaded', function() {
    console.log('🔐 CTF Bandit initialisé');
    
    // Initialiser selon la page
    if (isHomePage()) {
        initHomePage();
    } else if (isLevelPage()) {
        initLevelPage();
    }
    
    // Toujours initialiser la sauvegarde
    initStorage();
});

// ===== FONCTIONS D'INITIALISATION =====
function isHomePage() {
    return window.location.pathname.endsWith('index.html') || 
           window.location.pathname.endsWith('/');
}

function isLevelPage() {
    return window.location.pathname.includes('level');
}

function initHomePage() {
    console.log('🏠 Initialisation page d\'accueil');
    updateProgressDisplay();
    updateLevelCards();
    setupAnimations();
}

function initLevelPage() {
    console.log('🎮 Initialisation page de niveau');
    const level = getCurrentLevel();
    if (level) {
        initLevelForm(level);
        updateLevelNavigation(level);
        setupLevelAnimations();
    }
}

function initStorage() {
    // Initialiser le stockage s'il n'existe pas
    if (!localStorage.getItem('ctfProgress')) {
        localStorage.setItem('ctfProgress', JSON.stringify({}));
    }
    if (!localStorage.getItem('unlockedLevels')) {
        localStorage.setItem('unlockedLevels', JSON.stringify([1]));
    }
    if (!localStorage.getItem('totalScore')) {
        localStorage.setItem('totalScore', '0');
    }
}

// ===== GESTION DE LA PROGRESSION =====
function getProgress() {
    return JSON.parse(localStorage.getItem('ctfProgress') || '{}');
}

function getUnlockedLevels() {
    return JSON.parse(localStorage.getItem('unlockedLevels') || '[1]');
}

function getTotalScore() {
    return parseInt(localStorage.getItem('totalScore') || '0');
}

function updateProgress(level, success = true) {
    const progress = getProgress();
    const now = new Date().toISOString();
    
    if (success && !progress[`level${level}`]) {
        // Nouveau niveau réussi
        progress[`level${level}`] = {
            completed: true,
            completedAt: now,
            points: LEVEL_POINTS[level] || 0
        };
        
        // Débloquer le niveau suivant
        const unlockedLevels = getUnlockedLevels();
        const nextLevel = parseInt(level) + 1;
        
        if (nextLevel <= 5 && !unlockedLevels.includes(nextLevel)) {
            unlockedLevels.push(nextLevel);
            localStorage.setItem('unlockedLevels', JSON.stringify(unlockedLevels));
            
            // Mettre à jour le score
            const currentScore = getTotalScore();
            const newScore = currentScore + (LEVEL_POINTS[level] || 0);
            localStorage.setItem('totalScore', newScore.toString());
            
            console.log(`✅ Niveau ${level} terminé! Score: ${newScore}`);
            
            // Notifier les autres onglets
            notifyProgressUpdate();
        }
        
        localStorage.setItem('ctfProgress', JSON.stringify(progress));
        return true;
    }
    return false;
}

function notifyProgressUpdate() {
    // Événement pour synchroniser les onglets
    window.dispatchEvent(new StorageEvent('storage', {
        key: 'ctfProgress',
        newValue: localStorage.getItem('ctfProgress')
    }));
}

// ===== PAGE D'ACCUEIL =====
function updateProgressDisplay() {
    const progress = getProgress();
    const completedCount = Object.keys(progress).length;
    
    // Mettre à jour le compteur
    const progressElement = document.getElementById('progress-count');
    if (progressElement) {
        progressElement.innerHTML = `<strong>${completedCount}/5</strong>`;
    }
    
    // Mettre à jour la barre de progression
    const progressFill = document.getElementById('progress-fill');
    if (progressFill) {
        const percentage = (completedCount / 5) * 100;
        progressFill.style.width = `${percentage}%`;
    }
    
    // Mettre à jour le score
    const score = getTotalScore();
    const scoreElement = document.getElementById('total-score');
    if (scoreElement) {
        scoreElement.textContent = `Score: ${score} points`;
    }
}

function updateLevelCards() {
    const unlockedLevels = getUnlockedLevels();
    
    for (let i = 1; i <= 5; i++) {
        const statusElement = document.getElementById(`status-${i}`);
        const card = document.querySelector(`.card-${i}`);
        
        if (statusElement && card) {
            if (unlockedLevels.includes(i)) {
                // Niveau débloqué
                statusElement.innerHTML = '<i class="fas fa-unlock"></i>';
                statusElement.style.color = '#28a745';
                
                card.style.opacity = '1';
                card.style.pointerEvents = 'auto';
                card.style.cursor = 'pointer';
                card.title = 'Cliquez pour commencer ce niveau';
                
                // Vérifier si complété
                const progress = getProgress();
                if (progress[`level${i}`]) {
                    statusElement.innerHTML = '<i class="fas fa-check-circle"></i>';
                    statusElement.style.color = '#20c997';
                }
            } else {
                // Niveau verrouillé
                statusElement.innerHTML = '<i class="fas fa-lock"></i>';
                statusElement.style.color = '#dc3545';
                
                card.style.opacity = '0.7';
                card.style.pointerEvents = 'none';
                card.style.cursor = 'not-allowed';
                card.title = 'Débloquez le niveau précédent';
            }
        }
    }
}

function setupAnimations() {
    // Animation des cartes au scroll
    const observerOptions = {
        threshold: 0.1,
        rootMargin: '0px 0px -50px 0px'
    };
    
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('animated');
            }
        });
    }, observerOptions);
    
    // Observer les cartes de niveau
    document.querySelectorAll('.level-card').forEach(card => {
        observer.observe(card);
    });
}

// ===== PAGES DE NIVEAUX =====
function getCurrentLevel() {
    const path = window.location.pathname;
    const match = path.match(/level(\d+)\.html$/);
    return match ? match[1] : null;
}

function initLevelForm(level) {
    const form = document.querySelector('form[data-level]');
    if (!form) return;
    
    form.dataset.level = level;
    
    form.addEventListener('submit', function(e) {
        e.preventDefault();
        
        const passwordInput = this.querySelector('input[name="password"]');
        const password = passwordInput.value.trim();
        const resultDiv = this.querySelector('.result') || createResultDiv(this);
        
        // Validation
        if (validatePassword(level, password)) {
            showSuccess(resultDiv, level);
            updateProgress(level, true);
            
            // Ajouter bouton niveau suivant
            setTimeout(() => addNextLevelButton(level, resultDiv), 1500);
        } else {
            showError(resultDiv);
            passwordInput.focus();
        }
    });
    
    // Focus sur le champ de mot de passe
    const passwordInput = form.querySelector('input[name="password"]');
    if (passwordInput) {
        setTimeout(() => passwordInput.focus(), 300);
    }
}

function validatePassword(level, password) {
    return PASSWORDS[level] === password;
}

function createResultDiv(form) {
    const div = document.createElement('div');
    div.className = 'result';
    form.parentNode.insertBefore(div, form.nextSibling);
    return div;
}

function showSuccess(resultDiv, level) {
    resultDiv.innerHTML = `
        <div class="success-message">
            <i class="fas fa-check-circle"></i>
            <h4>✅ Succès !</h4>
            <p>Mot de passe correct. Tu as débloqué le niveau ${parseInt(level) + 1} !</p>
            <p class="points">+${LEVEL_POINTS[level]} points</p>
        </div>
    `;
    resultDiv.className = 'result success';
    
    // Animation
    resultDiv.style.animation = 'slideIn 0.5s ease';
}

function showError(resultDiv) {
    resultDiv.innerHTML = `
        <div class="error-message">
            <i class="fas fa-times-circle"></i>
            <h4>❌ Échec</h4>
            <p>Mot de passe incorrect. Réessaie !</p>
            <p class="hint">Astuce : Vérifie bien ton orthographe</p>
        </div>
    `;
    resultDiv.className = 'result error';
    
    // Animation
    resultDiv.style.animation = 'shake 0.5s ease';
}

function addNextLevelButton(currentLevel, resultDiv) {
    const nextLevel = parseInt(currentLevel) + 1;
    
    if (nextLevel <= 5) {
        const button = document.createElement('a');
        button.href = `level${nextLevel}.html`;
        button.className = 'btn next-level-btn';
        button.innerHTML = `
            <i class="fas fa-arrow-right"></i>
            Passer au niveau ${nextLevel}
        `;
        
        const container = document.createElement('div');
        container.style.marginTop = '20px';
        container.appendChild(button);
        
        resultDiv.appendChild(container);
        
        // Animation
        button.style.animation = 'fadeIn 1s ease';
    } else if (nextLevel > 5) {
        // Tous les niveaux terminés
        const completionDiv = document.createElement('div');
        completionDiv.className = 'completion-message';
        completionDiv.innerHTML = `
            <div style="background: linear-gradient(135deg, #28a745, #20c997); color: white; padding: 25px; border-radius: 10px; margin-top: 20px;">
                <h3><i class="fas fa-trophy"></i> FÉLICITATIONS !</h3>
                <p>Tu as terminé tous les niveaux du CTF Bandit !</p>
                <p>Score final : <strong>${getTotalScore()} points</strong></p>
                <a href="../index.html" class="btn" style="background: white; color: #28a745; margin-top: 15px;">
                    <i class="fas fa-home"></i> Retour à l'accueil
                </a>
            </div>
        `;
        resultDiv.appendChild(completionDiv);
    }
}

function updateLevelNavigation(level) {
    // Mettre à jour les liens de navigation
    const prevLink = document.querySelector('a[href*="level"][href*="prev"]');
    const nextLink = document.querySelector('a[href*="level"][href*="next"]');
    
    const levelNum = parseInt(level);
    
    if (prevLink && levelNum > 1) {
        prevLink.href = `level${levelNum - 1}.html`;
    }
    
    if (nextLink && levelNum < 5) {
        nextLink.href = `level${levelNum + 1}.html`;
    }
    
    // Vérifier si le niveau est débloqué
    const unlockedLevels = getUnlockedLevels();
    if (!unlockedLevels.includes(levelNum)) {
        // Rediriger vers la page d'accueil si niveau non débloqué
        window.location.href = '../index.html';
    }
}

function setupLevelAnimations() {
    // Animation pour le terminal
    const terminal = document.querySelector('.terminal');
    if (terminal) {
        terminal.style.animation = 'typewriter 2s steps(40)';
    }
    
    // Animation pour les éléments de défi
    const challengeElements = document.querySelectorAll('.challenge-box > *');
    challengeElements.forEach((el, index) => {
        el.style.animationDelay = `${index * 0.2}s`;
        el.classList.add('fade-in-up');
    });
}

// ===== ANIMATIONS CSS DYNAMIQUES =====
function injectAnimationsCSS() {
    const style = document.createElement('style');
    style.textContent = `
        @keyframes slideIn {
            from {
                opacity: 0;
                transform: translateY(-20px);
            }
            to {
                opacity: 1;
                transform: translateY(0);
            }
        }
        
        @keyframes shake {
            0%, 100% { transform: translateX(0); }
            10%, 30%, 50%, 70%, 90% { transform: translateX(-5px); }
            20%, 40%, 60%, 80% { transform: translateX(5px); }
        }
        
        @keyframes fadeIn {
            from { opacity: 0; }
            to { opacity: 1; }
        }
        
        @keyframes typewriter {
            from { width: 0; }
            to { width: 100%; }
        }
        
        @keyframes fadeInUp {
            from {
                opacity: 0;
                transform: translateY(20px);
            }
            to {
                opacity: 1;
                transform: translateY(0);
            }
        }
        
        .fade-in-up {
            animation: fadeInUp 0.6s ease forwards;
            opacity: 0;
        }
        
        .level-card.animated {
            animation: fadeInUp 0.8s ease forwards;
        }
        
        .success-message, .error-message {
            text-align: center;
            padding: 20px;
        }
        
        .success-message i {
            font-size: 3rem;
            color: #28a745;
            margin-bottom: 15px;
        }
        
        .error-message i {
            font-size: 3rem;
            color: #dc3545;
            margin-bottom: 15px;
        }
        
        .points {
            font-size: 1.2rem;
            font-weight: bold;
            color: #28a745;
            margin-top: 10px;
        }
        
        .hint {
            font-size: 0.9rem;
            color: #6c757d;
            font-style: italic;
        }
        
        .next-level-btn {
            display: inline-block;
            background: linear-gradient(135deg, #28a745, #20c997);
            color: white;
            padding: 12px 25px;
            border-radius: 50px;
            text-decoration: none;
            font-weight: bold;
            transition: all 0.3s ease;
        }
        
        .next-level-btn:hover {
            transform: translateY(-3px);
            box-shadow: 0 5px 15px rgba(40, 167, 69, 0.3);
        }
    `;
    document.head.appendChild(style);
}

// Injecter les animations au chargement
injectAnimationsCSS();

// ===== ÉCOUTEURS D'ÉVÉNEMENTS =====
// Synchroniser la progression entre les onglets
window.addEventListener('storage', function(e) {
    if (e.key === 'ctfProgress' || e.key === 'unlockedLevels') {
        updateProgressDisplay();
        updateLevelCards();
    }
});

// Rafraîchir la progression quand on revient sur la page
window.addEventListener('pageshow', function() {
    updateProgressDisplay();
    updateLevelCards();
});