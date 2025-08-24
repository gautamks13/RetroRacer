// Audio Manager for Retro Hill Climber
class AudioManager {
    constructor() {
        this.audioContext = null;
        this.masterVolume = 0.3; // Lower default volume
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

        // Create a jazz-style background track inspired by classic crooner era
        const context = this.audioContext;
        const bassOsc = context.createOscillator();
        const chordOsc1 = context.createOscillator();
        const chordOsc2 = context.createOscillator();
        const leadOsc = context.createOscillator();
        const bassGain = context.createGain();
        const chordGain = context.createGain();
        const leadGain = context.createGain();
        const filter = context.createBiquadFilter();
        const reverb = context.createConvolver();
        
        // Bass line - walking bass style
        bassOsc.type = 'sine';
        bassOsc.frequency.setValueAtTime(65, context.currentTime); // Low C
        bassOsc.connect(bassGain);
        bassGain.connect(context.destination);
        bassGain.gain.setValueAtTime(this.masterVolume * 0.08, context.currentTime);
        
        // Chord accompaniment
        chordOsc1.type = 'sine';
        chordOsc2.type = 'sine';
        chordOsc1.frequency.setValueAtTime(261, context.currentTime); // Middle C
        chordOsc2.frequency.setValueAtTime(330, context.currentTime); // E
        
        chordOsc1.connect(chordGain);
        chordOsc2.connect(chordGain);
        chordGain.connect(context.destination);
        chordGain.gain.setValueAtTime(this.masterVolume * 0.04, context.currentTime);
        
        // Lead melody - smoother, jazz-style
        leadOsc.type = 'sine';
        leadOsc.frequency.setValueAtTime(523, context.currentTime); // High C
        leadOsc.connect(filter);
        filter.connect(leadGain);
        leadGain.connect(context.destination);
        
        filter.type = 'lowpass';
        filter.frequency.setValueAtTime(3000, context.currentTime);
        leadGain.gain.setValueAtTime(this.masterVolume * 0.06, context.currentTime);
        
        // Melody inspired by "My Way" chord progressions
        const melody = [523, 494, 440, 392, 349, 330, 294, 330, 349, 392, 440, 494];
        const bassLine = [65, 73, 82, 87, 98, 110, 123, 131];
        const chords = [
            [261, 330], [294, 370], [330, 415], [349, 440],
            [392, 494], [440, 554], [494, 622], [523, 659]
        ];
        
        let currentNote = 0;
        let currentBass = 0;
        let currentChord = 0;
        
        const playNextNote = () => {
            if (this.isBackgroundMusicPlaying) {
                // Update melody
                leadOsc.frequency.setValueAtTime(melody[currentNote], context.currentTime);
                currentNote = (currentNote + 1) % melody.length;
                
                // Update bass every 2 melody notes for walking bass feel
                if (currentNote % 2 === 0) {
                    bassOsc.frequency.setValueAtTime(bassLine[currentBass], context.currentTime);
                    currentBass = (currentBass + 1) % bassLine.length;
                }
                
                // Update chords every 4 melody notes
                if (currentNote % 4 === 0) {
                    chordOsc1.frequency.setValueAtTime(chords[currentChord][0], context.currentTime);
                    chordOsc2.frequency.setValueAtTime(chords[currentChord][1], context.currentTime);
                    currentChord = (currentChord + 1) % chords.length;
                }
                
                setTimeout(playNextNote, 800); // Slower, more relaxed tempo
            }
        };
        
        bassOsc.start();
        chordOsc1.start();
        chordOsc2.start();
        leadOsc.start();
        playNextNote();
        
        return {
            stop: () => {
                this.isBackgroundMusicPlaying = false;
                bassOsc.stop();
                chordOsc1.stop();
                chordOsc2.stop();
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
