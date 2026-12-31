import * as Tone from "tone"

const generateButton = document.querySelector("#generate_button");

const playButton = document.querySelector("#play_button");
const pauseButton = document.querySelector("#pause_button");
const stopButton = document.querySelector("#stop_button");
const clock = document.querySelector("#clock");

const minPitchInput = document.querySelector("#min_pitch");
const maxPitchInput = document.querySelector("#max_pitch");
const stepsInput = document.querySelector("#steps");
const volatilityInput = document.querySelector("#volatility");
const numNotesInput = document.querySelector("#numNotes");

const synth = new Tone.Synth().toDestination();
const transport = Tone.getTransport();

let steps = stepsInput.valueAsNumber;
let volatility = volatilityInput.valueAsNumber;
let numNotes = numNotesInput.valueAsNumber;
let minPitch = minPitchInput.valueAsNumber;
let maxPitch = maxPitchInput.valueAsNumber;
let numPitches = maxPitch - minPitch + 1;

let song = generateSong();
let state = "stopped";

function updateState(newState) { 
    console.log(newState, 'numNotes:', numNotes, 'song:', song.length)
    state = newState;
    playButton.disabled = (state == "playing");
    pauseButton.disabled = (state != "playing");
    stopButton.disabled = (state == "stopped");
}

function onGenerate() {
    song = generateSong();
}

function onPlay() {
    if (state == "stopped") {
        console.log('scheduling')
        scheduleNotes();
    }
    transport.start();
    updateState("playing");
}

function onPause() {
    transport.pause();
    updateState("paused");
}

function onEnd() {
    transport.stop();
    transport.position = 0;
    transport.cancel();
    updateState("stopped");
    clock.textContent = `0:0:0`;
}

function scheduleNotes() {
    console.log('scheduling song:', song.length, 'time:', transport.position)
    for (const [i, value] of song.entries()) {
        const freq = Tone.Frequency(value, "midi").toNote();
        const bbs = `0:0:${i}`;
        transport.schedule((time) => {
            synth.triggerAttackRelease(freq, "16n", time);
            clock.textContent = Tone.Time(bbs).toBarsBeatsSixteenths();
        }, bbs);
    }
    const endTime = `0:0:${numNotes}`;

    transport.schedule(() => {
        onEnd();
    }, endTime);

}

generateButton.addEventListener("click", onGenerate)
playButton.addEventListener("click", onPlay)
pauseButton.addEventListener("click", onPause)
stopButton.addEventListener("click", onEnd)


minPitchInput.addEventListener("change", () => {
    minPitch = minPitchInput.valueAsNumber;
    numPitches = maxPitch - minPitch + 1;

})
maxPitchInput.addEventListener("change", () => {
    maxPitch = maxPitchInput.valueAsNumber;
    numPitches = maxPitch - minPitch + 1;
})
stepsInput.addEventListener("change", () => {
    steps = stepsInput.valueAsNumber;
})
volatilityInput.addEventListener("change", () => {
    volatility = volatilityInput.valueAsNumber;
})
numNotesInput.addEventListener("change", () => {
    numNotes = numNotesInput.valueAsNumber;
})


function generateSong() {

    let Notes = Array.from({ length: steps }, () => { 
        return Array.from({length: numNotes}).fill(0);
    });

    Notes[0] = generateRandomNotes();

    for (let i = 0; i < steps - 1; i++) {
        Notes[i+1] = update(Notes[i]);
    }

    return Notes[steps-1]
}

function generateRandomNotes() {

    return Array.from({ length: numNotes }, () => {
        return Math.floor( Math.random() * numPitches ) + minPitch
    });
}

function update(notes) {

    let newNotes = Array.from(notes);

    for (let index = 0; index < numNotes; index++) {

        let best = minPitch;
        let cost = Infinity;

        for (let guess = minPitch; guess <= maxPitch; guess++) {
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
    varianceCost /= numNotes;

    const neighbors = getNeighbors(index);

    let consonanceCost = 0;
    for (let index of neighbors) {
        consonanceCost += (guess - notes.at(index))**2;
    }
    consonanceCost /= neighbors.length;

    const totalCost = consonanceCost - volatility * varianceCost;

    return totalCost;
}

function getNeighbors(index) {

    let neighbors = [1,8,32];
    neighbors = neighbors.map( (item) => {return -item }).concat(neighbors); // [-1, 1]
    neighbors = neighbors.map( (item) => {return (item + index) % numNotes}); // [-1, 1]

    return neighbors;
}