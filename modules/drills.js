/**
 * modules/drills.js
 * Database of drills and random generator
 */

const Drills = {
    presets: [
        {
            id: 'el_presidente',
            name: 'El Presidente',
            desc: '3 cibles, dos aux cibles. Tournez, 2 tirs sur chaque cible, reload, 2 tirs sur chaque.',
            par: 10
        },
        {
            id: 'bill_drill',
            name: 'Bill Drill',
            desc: '1 cible à 7 yards. 6 coups le plus vite possible dans la A-zone.',
            par: 3
        },
        {
            id: 'mozambique',
            name: 'Mozambique (Failure)',
            desc: '2 au corps, 1 à la tête.',
            par: 2.5
        },
        {
            id: 'box_drill',
            name: 'Box Drill',
            desc: '2 cibles. 2 corps C1, 2 corps C2, 1 tête C2, 1 tête C1.',
            par: 6
        }
    ],

    actions: [
        "Rechargez",
        "Genou terre",
        "Changez d'épaule",
        "Couvert gauche",
        "Couvert droit",
        "Cible Rouge",
        "Cible Bleue",
        "Cible 1",
        "Cible 2"
    ],

    getAll: function () {
        return this.presets;
    },

    getById: function (id) {
        return this.presets.find(d => d.id === id);
    },

    generateRandom: function () {
        // Generate a random sequence
        const count = Math.floor(Math.random() * 3) + 2; // 2 to 4 actions
        let sequence = [];

        for (let i = 0; i < count; i++) {
            const action = this.actions[Math.floor(Math.random() * this.actions.length)];
            sequence.push(action);
        }

        return {
            name: "Drill Aleatoire",
            desc: sequence.join(" -> "),
            sequence: sequence
        };
    }
};

window.Drills = Drills;
