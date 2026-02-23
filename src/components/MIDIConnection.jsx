import React from 'react';
import { useMIDI } from '../hooks/useMIDI';
import { Cable, AlertCircle } from 'lucide-react';

export default function MIDIConnection({ onDeviceSelected }) {
    const { inputs, selectedInputId, selectDevice, error } = useMIDI();

    // Notify parent of selected device
    React.useEffect(() => {
        const selectedInput = inputs.find(i => i.id === selectedInputId);
        if (onDeviceSelected && selectedInput) {
            onDeviceSelected(selectedInput);
        }
    }, [selectedInputId, inputs, onDeviceSelected]);

    return (
        <div className="bg-slate-800 p-6 rounded-xl border border-slate-700 shadow-xl max-w-md w-full">
            <div className="flex items-center gap-3 mb-6">
                <div className="p-3 bg-emerald-500/20 rounded-lg">
                    <Cable className="w-6 h-6 text-emerald-400" />
                </div>
                <h2 className="text-xl font-bold text-slate-100">MIDI Connection</h2>
            </div>

            {error ? (
                <div className="flex items-start gap-3 p-4 bg-red-500/10 border border-red-500/20 rounded-lg text-red-400">
                    <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" />
                    <p className="text-sm">{error}</p>
                </div>
            ) : inputs.length === 0 ? (
                <div className="text-center p-6 bg-slate-900/50 rounded-lg border border-slate-700/50">
                    <p className="text-slate-400">No MIDI devices detected.</p>
                    <p className="text-xs text-slate-500 mt-2">Connect a keyboard to begin.</p>
                </div>
            ) : (
                <div className="space-y-4">
                    <label className="block text-sm font-medium text-slate-300">
                        Select Input Device
                    </label>
                    <select
                        value={selectedInputId}
                        onChange={(e) => selectDevice(e.target.value)}
                        className="w-full bg-slate-900 border border-slate-700 text-slate-100 rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-emerald-500 transition-shadow appearance-none cursor-pointer"
                    >
                        {inputs.map((input) => (
                            <option key={input.id} value={input.id}>
                                {input.name || `MIDI Device ${input.id}`}
                            </option>
                        ))}
                    </select>
                    <p className="text-xs text-emerald-400/80 mt-2 flex items-center gap-2">
                        <span className="w-2 h-2 rounded-full bg-emerald-400 ml-1 animate-pulse"></span>
                        Connected and listening
                    </p>
                </div>
            )}
        </div>
    );
}
