const MIN_PITCH = 48;     // C3
const MAX_PITCH = 84;      // C6
const NUM_PITCHES = MAX_PITCH - MIN_PITCH + 1;
const NUM_NOTES = 64;

const play_button = document.querySelector("#play_button");
const stop_button = document.querySelector("#stop_button");
const steps_input = document.querySelector("#steps");

const synth = new Tone.Synth().toDestination();
const transport = Tone.getTransport();
// debugger;

play_button.addEventListener("click", function onClick () {

    
    const now = Tone.now();
    const song = generateSong();
    const noteLength = 0.1;

    for (const [i, value] of song.entries()) {
        let freq = Tone.Frequency(value, "midi").toNote();
        synth.triggerAttackRelease(freq, "8n", now + noteLength * i);
    }
})

stop_button.addEventListener("click", function onClick () {
    const now = Tone.now();
    synth.envelope.cancel(now); // cancel volume changes
    synth.frequency.cancelScheduledValues(now); // cancel freq changes
    synth.triggerRelease(now); // fade out
})

steps_input.addEventListener("change", event => {
    steps = steps_input.valueAsNumber;
})

let steps = steps_input.valueAsNumber;

function generateSong() {

    let Notes = Array.from({ length: steps }, () => { 
        return new Array(NUM_NOTES).fill(0);
    });

    Notes[0] = generateRandomNotes();

    for (let i = 0; i < steps - 1; i++) {
        Notes[i+1] = update(Notes[i]);
    }

    return Notes[steps-1]

}

function generateRandomNotes() {

    return Array.from({ length: NUM_NOTES }, () => {
        return Math.floor( Math.random() * NUM_PITCHES ) + MIN_PITCH
    });
}

function update(notes) {

    let newNotes = Array.from(notes);

    for (let index = 0; index < NUM_NOTES; index++) {

        let best = MIN_PITCH;
        let cost = Infinity;

        for (let guess = MIN_PITCH; guess <= MAX_PITCH; guess++) {
            let guessCost = costFunc(guess, index, newNotes);
            if (guessCost < cost) {
                cost = guessCost;
                best = guess;
            }
        }

        newNotes[index] = best;
    }

    return newNotes;
}

function costFunc(guess, index, notes) {

    let varianceCost = 0;
    for (let pitch of notes) {
        varianceCost += (guess - pitch)**2;
    }
    varianceCost /= NUM_NOTES;

    const neighbors = getNeighbors(index);

    let consonanceCost = 0;
    for (let index of neighbors) {
        consonanceCost += (guess - notes.at(index))**2;
    }
    consonanceCost /= neighbors.length;

    const volatility = 0.1;

    const totalCost = consonanceCost - volatility * varianceCost;

    return totalCost;
}

function getNeighbors(index) {

    // index = 0
    let neighbors = [1, 16];
    neighbors = neighbors.map( (item) => {return -item }).concat(neighbors); // [-1, 1]
    neighbors = neighbors.map( (item) => {return (item + index) % NUM_NOTES}); // [-1, 1]

    return neighbors;
}