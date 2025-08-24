// Audio Manager for Retro Hill Climber
class AudioManager {
    constructor() {
        this.audioContext = null;
        this.masterVolume = 0.5;
        this.sounds = {};
        this.backgroundMusic = null;
        this.isBackgroundMusicPlaying = false;
        
        // Initialize audio context
        this.initAudioContext();
        
        // Create sound effects
        this.createSounds();
    }

    initAudioContext() {
        try {
            this.audioContext = new (window.AudioContext || window.webkitAudioContext)();
            
            // Resume audio context on user interaction (required by browsers)
            document.addEventListener('click', () => {
                if (this.audioContext.state === 'suspended') {
                    this.audioContext.resume();
                }
            }, { once: true });
            
            document.addEventListener('touchstart', () => {
                if (this.audioContext.state === 'suspended') {
                    this.audioContext.resume();
                }
            }, { once: true });
            
        } catch (error) {
            console.warn('Web Audio API not supported:', error);
        }
    }

    createSounds() {
        if (!this.audioContext) return;

        // Create retro-style sound effects using oscillators
        this.sounds = {
            navigate: () => this.createBeepSound(800, 0.1, 'square'),
            select: () => this.createBeepSound(1200, 0.1, 'sine'),
            engine: () => this.createEngineSound(),
            collect: () => this.createCollectSound(),
            fuel: () => this.createFuelSound(),
            unlock: () => this.createUnlockSound(),
            pause: () => this.createBeepSound(400, 0.2, 'triangle'),
            resume: () => this.createBeepSound(600, 0.2, 'triangle'),
            error: () => this.createErrorSound()
        };
    }

    createBeepSound(frequency, duration, waveType = 'sine') {
        if (!this.audioContext) return;

        const oscillator = this.audioContext.createOscillator();
        const gainNode = this.audioContext.createGain();
        
        oscillator.connect(gainNode);
        gainNode.connect(this.audioContext.destination);
        
        oscillator.type = waveType;
        oscillator.frequency.setValueAtTime(frequency, this.audioContext.currentTime);
        
        gainNode.gain.setValueAtTime(0, this.audioContext.currentTime);
        gainNode.gain.linearRampToValueAtTime(this.masterVolume * 0.3, this.audioContext.currentTime + 0.01);
        gainNode.gain.exponentialRampToValueAtTime(0.001, this.audioContext.currentTime + duration);
        
        oscillator.start(this.audioContext.currentTime);
        oscillator.stop(this.audioContext.currentTime + duration);
    }

    createEngineSound() {
        if (!this.audioContext) return;

        const oscillator = this.audioContext.createOscillator();
        const gainNode = this.audioContext.createGain();
        const filterNode = this.audioContext.createBiquadFilter();
        
        oscillator.connect(filterNode);
        filterNode.connect(gainNode);
        gainNode.connect(this.audioContext.destination);
        
        oscillator.type = 'sawtooth';
        oscillator.frequency.setValueAtTime(100, this.audioContext.currentTime);
        oscillator.frequency.linearRampToValueAtTime(200, this.audioContext.currentTime + 0.1);
        
        filterNode.type = 'lowpass';
        filterNode.frequency.setValueAtTime(500, this.audioContext.currentTime);
        
        gainNode.gain.setValueAtTime(0, this.audioContext.currentTime);
        gainNode.gain.linearRampToValueAtTime(this.masterVolume * 0.2, this.audioContext.currentTime + 0.01);
        gainNode.gain.linearRampToValueAtTime(0, this.audioContext.currentTime + 0.1);
        
        oscillator.start(this.audioContext.currentTime);
        oscillator.stop(this.audioContext.currentTime + 0.1);
    }

    createCollectSound() {
        if (!this.audioContext) return;

        // Multi-tone collect sound
        const frequencies = [523, 659, 784]; // C, E, G notes
        
        frequencies.forEach((freq, index) => {
            setTimeout(() => {
                this.createBeepSound(freq, 0.15, 'sine');
            }, index * 50);
        });
    }

    createFuelSound() {
        if (!this.audioContext) return;

        const oscillator = this.audioContext.createOscillator();
        const gainNode = this.audioContext.createGain();
        
        oscillator.connect(gainNode);
        gainNode.connect(this.audioContext.destination);
        
        oscillator.type = 'triangle';
        oscillator.frequency.setValueAtTime(220, this.audioContext.currentTime);
        oscillator.frequency.linearRampToValueAtTime(440, this.audioContext.currentTime + 0.3);
        
        gainNode.gain.setValueAtTime(0, this.audioContext.currentTime);
        gainNode.gain.linearRampToValueAtTime(this.masterVolume * 0.4, this.audioContext.currentTime + 0.01);
        gainNode.gain.exponentialRampToValueAtTime(0.001, this.audioContext.currentTime + 0.3);
        
        oscillator.start(this.audioContext.currentTime);
        oscillator.stop(this.audioContext.currentTime + 0.3);
    }

    createUnlockSound() {
        if (!this.audioContext) return;

        // Ascending arpeggio
        const notes = [261, 329, 392, 523]; // C, E, G, C
        
        notes.forEach((freq, index) => {
            setTimeout(() => {
                this.createBeepSound(freq, 0.2, 'square');
            }, index * 100);
        });
    }

    createErrorSound() {
        if (!this.audioContext) return;

        const oscillator = this.audioContext.createOscillator();
        const gainNode = this.audioContext.createGain();
        
        oscillator.connect(gainNode);
        gainNode.connect(this.audioContext.destination);
        
        oscillator.type = 'sawtooth';
        oscillator.frequency.setValueAtTime(200, this.audioContext.currentTime);
        oscillator.frequency.linearRampToValueAtTime(100, this.audioContext.currentTime + 0.3);
        
        gainNode.gain.setValueAtTime(0, this.audioContext.currentTime);
        gainNode.gain.linearRampToValueAtTime(this.masterVolume * 0.3, this.audioContext.currentTime + 0.01);
        gainNode.gain.exponentialRampToValueAtTime(0.001, this.audioContext.currentTime + 0.3);
        
        oscillator.start(this.audioContext.currentTime);
        oscillator.stop(this.audioContext.currentTime + 0.3);
    }

    createBackgroundMusic() {
        if (!this.audioContext) return null;

        // Create a retro synthwave-style background track
        const context = this.audioContext;
        const bassOsc = context.createOscillator();
        const leadOsc = context.createOscillator();
        const bassGain = context.createGain();
        const leadGain = context.createGain();
        const filter = context.createBiquadFilter();
        
        // Bass line
        bassOsc.type = 'square';
        bassOsc.frequency.setValueAtTime(80, context.currentTime);
        bassOsc.connect(bassGain);
        bassGain.connect(context.destination);
        bassGain.gain.setValueAtTime(this.masterVolume * 0.1, context.currentTime);
        
        // Lead synth
        leadOsc.type = 'sawtooth';
        leadOsc.frequency.setValueAtTime(440, context.currentTime);
        leadOsc.connect(filter);
        filter.connect(leadGain);
        leadGain.connect(context.destination);
        
        filter.type = 'lowpass';
        filter.frequency.setValueAtTime(2000, context.currentTime);
        leadGain.gain.setValueAtTime(this.masterVolume * 0.05, context.currentTime);
        
        // Simple melody pattern
        const melody = [440, 523, 659, 523, 440, 392, 330, 392];
        let currentNote = 0;
        
        const playNextNote = () => {
            if (this.isBackgroundMusicPlaying) {
                leadOsc.frequency.setValueAtTime(melody[currentNote], context.currentTime);
                currentNote = (currentNote + 1) % melody.length;
                setTimeout(playNextNote, 500);
            }
        };
        
        bassOsc.start();
        leadOsc.start();
        playNextNote();
        
        return {
            stop: () => {
                this.isBackgroundMusicPlaying = false;
                bassOsc.stop();
                leadOsc.stop();
            }
        };
    }

    playSound(soundName) {
        if (this.sounds[soundName]) {
            try {
                this.sounds[soundName]();
            } catch (error) {
                console.warn(`Failed to play sound: ${soundName}`, error);
            }
        }
    }

    playBackgroundMusic() {
        if (!this.isBackgroundMusicPlaying) {
            this.isBackgroundMusicPlaying = true;
            this.backgroundMusic = this.createBackgroundMusic();
        }
    }

    stopBackgroundMusic() {
        if (this.backgroundMusic) {
            this.backgroundMusic.stop();
            this.backgroundMusic = null;
        }
        this.isBackgroundMusicPlaying = false;
    }

    setMasterVolume(volume) {
        this.masterVolume = Math.max(0, Math.min(1, volume));
    }
}

// Global audio manager instance
const audioManager = new AudioManager();

// Global functions for use in other modules
function playSound(soundName) {
    audioManager.playSound(soundName);
}

function playBackgroundMusic() {
    audioManager.playBackgroundMusic();
}

function stopBackgroundMusic() {
    audioManager.stopBackgroundMusic();
}

function updateMasterVolume(volume) {
    audioManager.setMasterVolume(volume);
}

// Export for use in other modules
window.audioManager = audioManager;
window.playSound = playSound;
window.playBackgroundMusic = playBackgroundMusic;
window.stopBackgroundMusic = stopBackgroundMusic;
window.updateMasterVolume = updateMasterVolume;
