// Game State Management
let gameState = {
    currentScreen: 'mainMenu',
    selectedCharacter: 'maya',
    selectedVehicle: 'car',
    selectedMap: 'normal',
    auraPoints: 0,
    volume: 50,
    unlockedContent: {
        characters: ['maya'],
        vehicles: ['car'],
        maps: ['normal']
    }
};

// Initialize the application
document.addEventListener('DOMContentLoaded', function() {
    loadGameState();
    initializeEventListeners();
    setupVolumeControl();
    hideLoadingScreen();
});

// Screen Management
function showScreen(screenId) {
    // Hide all screens
    document.querySelectorAll('.screen').forEach(screen => {
        screen.classList.remove('active');
    });
    
    // Show target screen
    const targetScreen = document.getElementById(screenId);
    if (targetScreen) {
        setTimeout(() => {
            targetScreen.classList.add('active');
            gameState.currentScreen = screenId;
        }, 200);
    }
    
    // Play navigation sound
    playSound('navigate');
}

function showGame() {
    if (typeof startGame === 'function') {
        showScreen('gameScreen');
        setTimeout(() => {
            startGame();
        }, 300);
    } else {
        console.error('Game module not loaded');
    }
}

// Character Selection
function initializeEventListeners() {
    // Character selection
    document.querySelectorAll('.character-card').forEach(card => {
        card.addEventListener('click', function() {
            const character = this.dataset.character;
            if (gameState.unlockedContent.characters.includes(character)) {
                selectCharacter(character);
            } else {
                showUnlockPrompt('character', character);
            }
        });
    });
    
    // Vehicle selection
    document.querySelectorAll('.vehicle-card').forEach(card => {
        card.addEventListener('click', function() {
            const vehicle = this.dataset.vehicle;
            if (gameState.unlockedContent.vehicles.includes(vehicle)) {
                selectVehicle(vehicle);
            } else {
                showUnlockPrompt('vehicle', vehicle);
            }
        });
    });
    
    // Map selection
    document.querySelectorAll('.map-card').forEach(card => {
        card.addEventListener('click', function() {
            const map = this.dataset.map;
            if (gameState.unlockedContent.maps.includes(map)) {
                selectMap(map);
            } else {
                showUnlockPrompt('map', map);
            }
        });
    });
    
    // Touch controls for mobile
    setupTouchControls();
}

function selectCharacter(character) {
    // Remove previous selection
    document.querySelectorAll('.character-card').forEach(card => {
        card.classList.remove('selected');
    });
    
    // Add selection to new character
    const selectedCard = document.querySelector(`[data-character="${character}"]`);
    if (selectedCard && selectedCard.classList.contains('unlocked')) {
        selectedCard.classList.add('selected');
        gameState.selectedCharacter = character;
        playSound('select');
        saveGameState();
    }
}

function selectVehicle(vehicle) {
    // Remove previous selection
    document.querySelectorAll('.vehicle-card').forEach(card => {
        card.classList.remove('selected');
    });
    
    // Add selection to new vehicle
    const selectedCard = document.querySelector(`[data-vehicle="${vehicle}"]`);
    if (selectedCard && selectedCard.classList.contains('unlocked')) {
        selectedCard.classList.add('selected');
        gameState.selectedVehicle = vehicle;
        playSound('select');
        saveGameState();
    }
}

function selectMap(map) {
    // Remove previous selection
    document.querySelectorAll('.map-card').forEach(card => {
        card.classList.remove('selected');
    });
    
    // Add selection to new map
    const selectedCard = document.querySelector(`[data-map="${map}"]`);
    if (selectedCard && selectedCard.classList.contains('unlocked')) {
        selectedCard.classList.add('selected');
        gameState.selectedMap = map;
        playSound('select');
        saveGameState();
    }
}

function showUnlockPrompt(type, item) {
    const costs = {
        character: { jack: 500, alex: 1000 },
        vehicle: { bike: 750 },
        map: { space: 1500 }
    };
    
    const cost = costs[type][item];
    if (gameState.auraPoints >= cost) {
        if (confirm(`Unlock ${item.toUpperCase()} for ${cost} AURA points?`)) {
            gameState.auraPoints -= cost;
            gameState.unlockedContent[type + 's'].push(item);
            updateUnlockStatus();
            saveGameState();
            playSound('unlock');
        }
    } else {
        alert(`Need ${cost} AURA points to unlock ${item.toUpperCase()}. You have ${gameState.auraPoints}.`);
        playSound('error');
    }
}

function updateUnlockStatus() {
    // Update character cards
    document.querySelectorAll('.character-card').forEach(card => {
        const character = card.dataset.character;
        if (gameState.unlockedContent.characters.includes(character)) {
            card.classList.remove('locked');
            card.classList.add('unlocked');
        }
    });
    
    // Update vehicle cards
    document.querySelectorAll('.vehicle-card').forEach(card => {
        const vehicle = card.dataset.vehicle;
        if (gameState.unlockedContent.vehicles.includes(vehicle)) {
            card.classList.remove('locked');
            card.classList.add('unlocked');
        }
    });
    
    // Update map cards
    document.querySelectorAll('.map-card').forEach(card => {
        const map = card.dataset.map;
        if (gameState.unlockedContent.maps.includes(map)) {
            card.classList.remove('locked');
            card.classList.add('unlocked');
        }
    });
}

// Volume Control
function setupVolumeControl() {
    const volumeSlider = document.getElementById('volumeSlider');
    const volumeValue = document.getElementById('volumeValue');
    
    volumeSlider.value = gameState.volume;
    volumeValue.textContent = gameState.volume + '%';
    
    volumeSlider.addEventListener('input', function() {
        gameState.volume = parseInt(this.value);
        volumeValue.textContent = gameState.volume + '%';
        updateMasterVolume(gameState.volume / 100);
        saveGameState();
    });
}

// Google Play Games Integration (Placeholder)
function linkGooglePlay() {
    // In a real implementation, this would integrate with Google Play Games API
    alert('Google Play Games integration is not available in this demo version.');
    playSound('error');
}

// Game Pause/Resume
function pauseGame() {
    if (typeof window.gamePaused !== 'undefined') {
        window.gamePaused = true;
        document.getElementById('pauseMenu').classList.add('active');
        playSound('pause');
    }
}

function resumeGame() {
    if (typeof window.gamePaused !== 'undefined') {
        window.gamePaused = false;
        document.getElementById('pauseMenu').classList.remove('active');
        playSound('resume');
    }
}

function endGame() {
    if (typeof stopGame === 'function') {
        stopGame();
    }
    document.getElementById('pauseMenu').classList.remove('active');
    showScreen('mainMenu');
    playSound('navigate');
}

// Touch Controls for Mobile
function setupTouchControls() {
    const accelerateBtn = document.getElementById('accelerateBtn');
    const reverseBtn = document.getElementById('reverseBtn');
    
    if (accelerateBtn && reverseBtn) {
        // Prevent default touch behaviors
        [accelerateBtn, reverseBtn].forEach(btn => {
            btn.addEventListener('touchstart', function(e) {
                e.preventDefault();
                this.classList.add('pressed');
            });
            
            btn.addEventListener('touchend', function(e) {
                e.preventDefault();
                this.classList.remove('pressed');
            });
            
            btn.addEventListener('contextmenu', function(e) {
                e.preventDefault();
            });
        });
        
        // Add pressed state styles
        const style = document.createElement('style');
        style.textContent = `
            .control-btn.pressed {
                transform: scale(0.9);
                box-shadow: 0 0 20px var(--neon-pink);
            }
        `;
        document.head.appendChild(style);
    }
}

// Local Storage Management
function saveGameState() {
    try {
        localStorage.setItem('retroHillClimber', JSON.stringify(gameState));
    } catch (error) {
        console.warn('Failed to save game state:', error);
    }
}

function loadGameState() {
    try {
        const saved = localStorage.getItem('retroHillClimber');
        if (saved) {
            const loadedState = JSON.parse(saved);
            gameState = { ...gameState, ...loadedState };
        }
    } catch (error) {
        console.warn('Failed to load game state:', error);
    }
    
    // Update UI based on loaded state
    updateUnlockStatus();
    updateAuraDisplay();
}

function updateAuraDisplay() {
    const auraCount = document.getElementById('auraCount');
    if (auraCount) {
        auraCount.textContent = gameState.auraPoints;
    }
}

// Utility Functions
function hideLoadingScreen() {
    setTimeout(() => {
        const loadingScreen = document.getElementById('loadingScreen');
        if (loadingScreen) {
            loadingScreen.classList.remove('active');
        }
    }, 1500);
}

// Keyboard Controls
document.addEventListener('keydown', function(event) {
    if (gameState.currentScreen === 'gameScreen') {
        if (typeof handleKeyDown === 'function') {
            handleKeyDown(event);
        }
    }
    
    // Global keyboard shortcuts
    switch(event.key) {
        case 'Escape':
            if (gameState.currentScreen === 'gameScreen') {
                pauseGame();
            } else if (gameState.currentScreen !== 'mainMenu') {
                showScreen('mainMenu');
            }
            break;
    }
});

document.addEventListener('keyup', function(event) {
    if (gameState.currentScreen === 'gameScreen') {
        if (typeof handleKeyUp === 'function') {
            handleKeyUp(event);
        }
    }
});

// Export game state for other modules
window.gameState = gameState;
window.updateAuraDisplay = updateAuraDisplay;
window.saveGameState = saveGameState;
