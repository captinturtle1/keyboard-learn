import * as Tone from 'tone';

// Create a polyphonic synth that can play multiple notes at once
const synth = new Tone.PolySynth(Tone.Synth, {
    oscillator: {
        type: "triangle"
    },
    envelope: {
        attack: 0.05,
        decay: 0.1,
        sustain: 0.3,
        release: 1
    }
}).toDestination();

// Keep track of active notes to prevent stuck notes
const activeNotes = new Set();

export const playNote = (midiNote, velocity = 1) => {
    // Ensure audio context is started (required by browsers)
    if (Tone.getContext().state !== 'running') {
        Tone.start();
    }

    const freq = Tone.mtof(midiNote);
    const normalizedVelocity = velocity / 127;

    synth.triggerAttack(freq, Tone.now(), normalizedVelocity);
    activeNotes.add(midiNote);
};

export const stopNote = (midiNote) => {
    if (activeNotes.has(midiNote)) {
        const freq = Tone.mtof(midiNote);
        synth.triggerRelease(freq, Tone.now());
        activeNotes.delete(midiNote);
    }
};

export const stopAllNotes = () => {
    synth.releaseAll();
    activeNotes.clear();
};
