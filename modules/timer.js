/**
 * modules/timer.js
 * Precision timer using requestAnimationFrame
 */

const Timer = {
    startTime: 0,
    elapsedTime: 0,
    timerId: null,
    isRunning: false,

    // Config
    delay: 3000, // 3 seconds start delay
    parTime: 0,  // 0 = infinite

    // UI Elements
    displayEl: null,

    init: function () {
        this.displayEl = document.getElementById('timer-display');
    },

    startRoutine: function (onStartCallback, onTickCallback, onFinishCallback) {
        if (this.isRunning) return;

        // 1. Random Start Delay or Fixed? (Fixed for now, random later)
        // Let's use the Audio module to say "Standby..." (handled by controller, not here directly ideally, but let's simulate flow)

        console.log("Timer Routine Started");

        setTimeout(() => {
            this.start(onTickCallback);
            if (onStartCallback) onStartCallback();
        }, this.delay);
    },

    start: function (onTickCallback) {
        this.startTime = performance.now();
        this.isRunning = true;

        const loop = (now) => {
            if (!this.isRunning) return;

            this.elapsedTime = (now - this.startTime) / 1000;

            // Update UI
            if (this.displayEl) {
                this.displayEl.textContent = this.formatTime(this.elapsedTime);
            }

            // Callback for PAR time check etc
            if (onTickCallback) onTickCallback(this.elapsedTime);

            this.timerId = requestAnimationFrame(loop);
        };

        this.timerId = requestAnimationFrame(loop);
    },

    stop: function () {
        this.isRunning = false;
        cancelAnimationFrame(this.timerId);
        return this.elapsedTime;
    },

    reset: function () {
        this.isRunning = false;
        this.elapsedTime = 0;
        if (this.displayEl) {
            this.displayEl.textContent = "00.00";
        }
    },

    formatTime: function (seconds) {
        return seconds.toFixed(2);
    }
};

// Expose globally
window.Timer = Timer;
