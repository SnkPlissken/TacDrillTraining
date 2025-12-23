/**
 * main app.js
 * Orchestra the logic between View, Timer, and Data
 */

const app = {
    // Current state
    state: {
        currentView: 'home',
        activeDrill: null, // { name: string, par: number }
        timerState: 'idle' // idle, running, finished
    },

    // Initialization
    init: function () {
        console.log("TacDrillTraining Initialized");

        // Initialize Audio context on first interaction (handled by browser policy, usually needs click)
        document.body.addEventListener('click', () => {
            if (window.Voice && !Voice.audioCtx) Voice.init();
        }, { once: true });

        // Bind Timer Button
        const btnStart = document.getElementById('btn-start');
        if (btnStart) btnStart.addEventListener('click', () => this.toggleTimer());

        this.renderView('home');
    },

    // Navigation Logic
    navigate: function (targetView) {
        // Special Pre-checks
        if (targetView === 'settings') {
            alert("Paramètres bientôt disponibles !");
            return;
        }

        // Logic when entering specific views
        if (targetView === 'drills') {
            this.renderDrillList();
        }

        if (targetView === 'history') {
            this.renderHistory();
        }

        if (targetView === 'random') {
            this.generateRandom(); // Auto generate one on enter
        }

        if (targetView === 'timer') {
            // If we nav manually to timer, clear active drill unless we were already there
            if (!this.state.activeDrill) {
                this.setupTimerUI("Free Timer", 0);
            }
        }

        this.renderView(targetView);
    },

    // View Renderer
    renderView: function (viewName) {
        document.querySelectorAll('.view').forEach(el => el.classList.add('hidden'));
        document.querySelectorAll('.nav-item').forEach(el => el.classList.remove('active'));

        const targetEl = document.getElementById(`view-${viewName}`);
        if (targetEl) targetEl.classList.remove('hidden');

        // Update Bottom Nav
        const navItems = document.querySelectorAll('.nav-item');
        // Map: Home=0, Drills=1, Timer/Random=2, Settings=3
        let activeIdx = 0;
        if (viewName === 'drills') activeIdx = 1;
        if (viewName === 'timer' || viewName === 'random') activeIdx = 2; // Keep timer active for random too
        if (viewName === 'history') activeIdx = 3; // Let's use the 4th slot used for settings for now or just none

        if (navItems[activeIdx]) navItems[activeIdx].classList.add('active');

        this.state.currentView = viewName;
    },

    /* --- FEATURE: DRILLS --- */
    renderDrillList: function () {
        const container = document.getElementById('drill-list');
        container.innerHTML = '';

        const drills = Drills.getAll();
        drills.forEach(drill => {
            const el = document.createElement('div');
            el.className = 'list-item';
            el.innerHTML = `
                <div>
                    <strong>${drill.name}</strong>
                    <div style="font-size:0.8rem; color:#888;">${drill.desc}</div>
                </div>
                <button class="btn-small" onclick="app.selectDrill('${drill.id}')">
                    <i class="fa-solid fa-play"></i>
                </button>
            `;
            container.appendChild(el);
        });
    },

    selectDrill: function (id) {
        const drill = Drills.getById(id);
        this.state.activeDrill = drill;
        this.setupTimerUI(drill.name, drill.par);
        this.navigate('timer');
    },

    /* --- FEATURE: RANDOM --- */
    generateRandom: function () {
        const drill = Drills.generateRandom();
        document.getElementById('random-desc').innerText = drill.desc;
        // Temporary store this random drill
        this.state.activeDrill = { name: drill.name + " (" + drill.desc.substring(0, 15) + "...)", par: 0 };
    },

    startDrill: function (type) {
        // From Random View
        if (type === 'random') {
            this.navigate('timer');
            this.setupTimerUI(this.state.activeDrill.name, 0);
        }
    },

    /* --- FEATURE: TIMER --- */
    setupTimerUI: function (title, par) {
        // Update some UI header if we had one for "Current Drill"
        // For now, just set internal state
        console.log("Setup Timer:", title);

        const parEl = document.getElementById('setting-par');
        if (parEl) parEl.innerText = par > 0 ? par + "s" : "Off";

        // Reset Timer Display
        Timer.reset();

        // Change button to Start
        const btn = document.getElementById('btn-start');
        btn.innerText = "START";
        btn.classList.remove('btn-danger');
        btn.classList.add('btn-primary');
        this.state.timerState = 'idle';
    },

    toggleTimer: function () {
        const btn = document.getElementById('btn-start');

        if (this.state.timerState === 'idle' || this.state.timerState === 'finished') {
            // STOP -> START SEQUENCE
            this.state.timerState = 'running';
            btn.innerText = "STOP";
            btn.classList.remove('btn-primary');
            btn.classList.add('btn-danger'); // Red for Stop

            // Voice Command Sequence
            Voice.speak("Standby");

            Timer.startRoutine(
                () => {
                    // On Start (after delay)
                    Voice.beep('start');
                },
                (time) => {
                    // On Tick
                    // Check Par Time?
                },
                () => {
                    // On Finish
                }
            );

        } else {
            // RUNNING -> STOP
            const finalTime = Timer.stop();
            this.state.timerState = 'finished';
            btn.innerText = "RESET / SAVE";
            btn.classList.remove('btn-danger');
            btn.classList.add('btn-primary');

            // Save to history automatically? Or ask?
            // For MVP, auto save
            Storage.saveRun(this.state.activeDrill ? this.state.activeDrill.name : "Free Timer", finalTime);
            Voice.speak("Fin de l'exercice");
        }
    },

    /* --- FEATURE: HISTORY --- */
    renderHistory: function () {
        const container = document.getElementById('history-list');
        container.innerHTML = '';

        const history = Storage.getHistory();
        const stats = Storage.getStats();

        document.getElementById('total-drills').innerText = stats.total;
        document.getElementById('avg-time').innerText = stats.avg;

        history.forEach(h => {
            const date = new Date(h.date).toLocaleDateString('fr-FR', { hour: '2-digit', minute: '2-digit' });
            const el = document.createElement('div');
            el.className = 'list-item';
            el.innerHTML = `
                <div>
                   <div style="font-weight:bold;">${h.time.toFixed(2)}s</div>
                   <div style="font-size:0.75rem; color:#888;">${h.drill}</div>
                </div>
                <div style="font-size:0.7rem; color:#666;">${date}</div>
            `;
            container.appendChild(el);
        });
    }
};

// Start the app when DOM is ready
document.addEventListener('DOMContentLoaded', () => {
    app.init();
});
