/**
 * modules/storage.js
 * LocalStorage wrapper for persistence
 */

const Storage = {
    KEY_HISTORY: 'tacdrill_history',

    saveRun: function (drillName, time, date = new Date()) {
        const entry = {
            id: Date.now(),
            drill: drillName,
            time: parseFloat(time),
            date: date.toISOString()
        };

        const history = this.getHistory();
        history.unshift(entry); // Add to top
        localStorage.setItem(this.KEY_HISTORY, JSON.stringify(history));
        return entry;
    },

    getHistory: function () {
        const data = localStorage.getItem(this.KEY_HISTORY);
        return data ? JSON.parse(data) : [];
    },

    getStats: function () {
        const history = this.getHistory();
        if (history.length === 0) return { total: 0, avg: 0 };

        const total = history.length;
        const sumFn = (acc, curr) => acc + curr.time;
        const sum = history.reduce(sumFn, 0);

        return {
            total: total,
            avg: (sum / total).toFixed(2)
        };
    },

    clear: function () {
        localStorage.removeItem(this.KEY_HISTORY);
    }
};

window.Storage = Storage;
