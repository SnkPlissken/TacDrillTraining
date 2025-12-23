/**
 * modules/voice.js
 * Handles Text-to-Speech and Sound Effects
 */

const Voice = {
    synth: window.speechSynthesis,
    voice: null,
    audioCtx: null,

    init: function () {
        // Init Audio Context for Beeps (user gesture required usually, handled on first click)
        this.loadVoices();
        if (speechSynthesis.onvoiceschanged !== undefined) {
            speechSynthesis.onvoiceschanged = this.loadVoices.bind(this);
        }
    },

    loadVoices: function () {
        const voices = this.synth.getVoices();
        // Try to find a good one (French or English generic)
        // Prefer "Google US English" or similar if English, or FR if French user
        // Let's pick a default French voice since user asked in French
        this.voice = voices.find(v => v.lang.includes('fr')) || voices[0];
        console.log("Voice selected:", this.voice ? this.voice.name : "Default");
    },

    speak: function (text) {
        if (!this.synth) return;
        if (this.synth.speaking) this.synth.cancel();

        const utter = new SpeechSynthesisUtterance(text);
        if (this.voice) utter.voice = this.voice;
        utter.rate = 1.1; // Slightly faster for drills
        utter.pitch = 1.0;

        this.synth.speak(utter);
    },

    beep: function (type = 'start') {
        // Simple Oscillator Beep
        if (!this.audioCtx) {
            this.audioCtx = new (window.AudioContext || window.webkitAudioContext)();
        }

        const osc = this.audioCtx.createOscillator();
        const gainNode = this.audioCtx.createGain();

        osc.connect(gainNode);
        gainNode.connect(this.audioCtx.destination);

        if (type === 'start') {
            osc.frequency.value = 1500; // High pitch for Go
            gainNode.gain.value = 0.5;
            osc.start();
            setTimeout(() => osc.stop(), 300); // 300ms beep
        } else if (type === 'standby') {
            osc.frequency.value = 400; // Low pitch for Standby (optional)
            gainNode.gain.value = 0.3;
            osc.start();
            setTimeout(() => osc.stop(), 500);
        }
    }
};

window.Voice = Voice;
