import { useState, useEffect, useCallback } from 'react';

export function useMIDI() {
    const [midiAccess, setMidiAccess] = useState(null);
    const [inputs, setInputs] = useState([]);
    const [selectedInputId, setSelectedInputId] = useState('');
    const [error, setError] = useState(null);

    useEffect(() => {
        if (!navigator.requestMIDIAccess) {
            setError('Web MIDI API is not supported in this browser.');
            return;
        }

        navigator.requestMIDIAccess()
            .then((access) => {
                setMidiAccess(access);
                updateInputs(access);

                access.onstatechange = (e) => {
                    updateInputs(access);
                };
            })
            .catch((err) => {
                setError(`Could not access MIDI devices: ${err.message}`);
            });

        return () => {
            if (midiAccess) {
                midiAccess.onstatechange = null;
            }
        }
    }, []);

    const updateInputs = (access) => {
        if (!access) return;
        const inputsArray = Array.from(access.inputs.values());
        setInputs(inputsArray);

        // Auto-select the first input if none is selected
        if (inputsArray.length > 0 && !selectedInputId) {
            setSelectedInputId(inputsArray[0].id);
        } else if (inputsArray.length === 0) {
            setSelectedInputId('');
        }
    };

    const selectDevice = useCallback((id) => {
        setSelectedInputId(id);
    }, []);

    return {
        midiAccess,
        inputs,
        selectedInputId,
        selectDevice,
        error
    };
}
