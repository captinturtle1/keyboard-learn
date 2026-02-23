import React, { useRef, useState } from 'react';
import { Midi } from '@tonejs/midi';
import { Upload, FileAudio, X } from 'lucide-react';

export default function MIDIUploader({ onMidiLoaded }) {
    const fileInputRef = useRef(null);
    const [fileName, setFileName] = useState(null);
    const [error, setError] = useState(null);
    const [isLoading, setIsLoading] = useState(false);

    const handleFileChange = async (e) => {
        const file = e.target.files[0];
        if (!file) return;

        if (!file.name.toLowerCase().endsWith('.mid') && !file.name.toLowerCase().endsWith('.midi')) {
            setError('Please select a valid .mid or .midi file');
            return;
        }

        setFileName(file.name);
        setError(null);
        setIsLoading(true);

        try {
            const arrayBuffer = await file.arrayBuffer();
            const midi = new Midi(arrayBuffer);
            onMidiLoaded(midi);
        } catch (err) {
            setError('Error parsing MIDI file.');
            console.error(err);
        } finally {
            setIsLoading(false);
            // Reset input so the same file could be loaded again if needed
            if (fileInputRef.current) {
                fileInputRef.current.value = '';
            }
        }
    };

    const clearFile = () => {
        setFileName(null);
        setError(null);
        onMidiLoaded(null);
    };

    return (
        <div className="bg-slate-800 p-6 rounded-xl border border-slate-700 shadow-xl w-full max-w-md">
            <div className="flex items-center gap-3 mb-6">
                <div className="p-3 bg-purple-500/20 rounded-lg">
                    <Upload className="w-6 h-6 text-purple-400" />
                </div>
                <h2 className="text-xl font-bold text-slate-100">Load MIDI File</h2>
            </div>

            <input
                type="file"
                ref={fileInputRef}
                onChange={handleFileChange}
                accept=".mid,.midi,audio/midi"
                className="hidden"
            />

            {error && (
                <p className="text-sm text-red-400 mb-4 bg-red-500/10 p-3 rounded-lg border border-red-500/20">
                    {error}
                </p>
            )}

            {!fileName ? (
                <button
                    onClick={() => fileInputRef.current?.click()}
                    disabled={isLoading}
                    className="w-full flex flex-col items-center justify-center p-8 border-2 border-dashed border-slate-600 rounded-xl hover:border-purple-400 hover:bg-slate-700/50 transition-colors group disabled:opacity-50 disabled:cursor-not-allowed"
                >
                    <Upload className="w-8 h-8 text-slate-400 group-hover:text-purple-400 mb-3 transition-colors" />
                    <span className="text-slate-300 font-medium">Click to upload MIDI</span>
                    <span className="text-slate-500 text-sm mt-1">.mid or .midi</span>
                </button>
            ) : (
                <div className="flex items-center justify-between p-4 bg-slate-900 rounded-lg border border-slate-700">
                    <div className="flex items-center gap-3 overflow-hidden">
                        <FileAudio className="w-5 h-5 text-purple-400 shrink-0" />
                        <span className="text-slate-300 truncate font-medium">
                            {fileName}
                        </span>
                    </div>
                    <button
                        onClick={clearFile}
                        className="p-2 hover:bg-slate-800 rounded-lg text-slate-400 hover:text-red-400 transition-colors"
                        title="Remove file"
                    >
                        <X className="w-4 h-4" />
                    </button>
                </div>
            )}
        </div>
    );
}
