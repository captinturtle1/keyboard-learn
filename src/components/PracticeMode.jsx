import React, { useState, useEffect } from 'react';
import { Play, Pause, RotateCcw, CheckCircle2 } from 'lucide-react';

export default function PracticeMode({ midiData, currentMidiInputNote }) {
    const [notes, setNotes] = useState([]);
    const [currentIndex, setCurrentIndex] = useState(0);
    const [isPlaying, setIsPlaying] = useState(false);
    const [startTime, setStartTime] = useState(null);

    // Extract notes when midiData changes
    useEffect(() => {
        if (midiData && midiData.tracks.length > 0) {
            // Find the track with the most notes, or just use track 0
            let mainTrack = midiData.tracks[0];
            for (const track of midiData.tracks) {
                if (track.notes.length > mainTrack.notes.length) {
                    mainTrack = track;
                }
            }

            // Sort notes by time just in case
            const sortedNotes = [...mainTrack.notes].sort((a, b) => a.time - b.time);
            setNotes(sortedNotes);
            setCurrentIndex(0);
            setIsPlaying(false);
        } else {
            setNotes([]);
            setCurrentIndex(0);
        }
    }, [midiData]);

    // Check if user played the correct note
    useEffect(() => {
        if (isPlaying && currentMidiInputNote && currentMidiInputNote.type === 'on') {
            const currentExpectedNote = notes[currentIndex];

            if (currentExpectedNote && currentMidiInputNote.note === currentExpectedNote.midi) {
                // Correct note played! Advance to next
                setCurrentIndex(prev => {
                    const next = prev + 1;
                    if (next >= notes.length) {
                        setIsPlaying(false); // Finished!
                    }
                    return next;
                });
            }
        }
    }, [currentMidiInputNote, isPlaying, notes, currentIndex]);

    const togglePlay = () => {
        if (currentIndex >= notes.length) {
            // Reset if finished
            setCurrentIndex(0);
        }
        setIsPlaying(!isPlaying);
    };

    const reset = () => {
        setCurrentIndex(0);
        setIsPlaying(false);
    };

    if (!midiData) {
        return null;
    }

    const isFinished = notes.length > 0 && currentIndex >= notes.length;
    const currentNote = notes[currentIndex];
    const nextNotes = notes.slice(currentIndex + 1, currentIndex + 6); // Look ahead 5 notes

    return (
        <div className="bg-slate-800 p-6 rounded-xl border border-slate-700 shadow-xl w-full max-w-4xl">
            <div className="flex items-center justify-between mb-8 pb-6 border-b border-slate-700">
                <div>
                    <h2 className="text-2xl font-bold font-slate-100 flex items-center gap-3">
                        Practice Mode
                        {isFinished && <CheckCircle2 className="w-6 h-6 text-emerald-400" />}
                    </h2>
                    <p className="text-slate-400 mt-1">
                        {notes.length} notes total &bull; Play the highlighted note
                    </p>
                </div>

                <div className="flex gap-3">
                    <button
                        onClick={reset}
                        className="p-3 bg-slate-700 hover:bg-slate-600 rounded-lg text-slate-300 transition-colors"
                        title="Reset"
                    >
                        <RotateCcw className="w-5 h-5" />
                    </button>

                    <button
                        onClick={togglePlay}
                        className={`flex items-center gap-2 px-6 py-3 rounded-lg font-bold transition-all ${isPlaying
                                ? 'bg-amber-500/20 text-amber-400 border border-amber-500/50 hover:bg-amber-500/30'
                                : 'bg-emerald-500 text-slate-900 hover:bg-emerald-400 shadow-lg shadow-emerald-500/20'
                            }`}
                    >
                        {isPlaying ? (
                            <>
                                <Pause className="w-5 h-5" /> Pause
                            </>
                        ) : (
                            <>
                                <Play className="w-5 h-5" /> {currentIndex > 0 && !isFinished ? 'Resume' : 'Start'}
                            </>
                        )}
                    </button>
                </div>
            </div>

            {!isPlaying && !isFinished && currentIndex === 0 && (
                <div className="text-center py-12 text-slate-400">
                    Click Start and play the notes on your MIDI keyboard as they appear.
                </div>
            )}

            {isFinished && (
                <div className="text-center py-12">
                    <h3 className="text-3xl font-bold text-emerald-400 mb-2">Song Completed!</h3>
                    <p className="text-slate-400">Great job. Click Reset to practice again.</p>
                </div>
            )}

            {(isPlaying || (currentIndex > 0 && !isFinished)) && (
                <div className="relative py-8">
                    {/* Progress Bar */}
                    <div className="w-full h-2 bg-slate-900 rounded-full mb-12 overflow-hidden">
                        <div
                            className="h-full bg-gradient-to-r from-cyan-400 to-emerald-400 transition-all duration-300 ease-out"
                            style={{ width: `${(currentIndex / notes.length) * 100}%` }}
                        />
                    </div>

                    <div className="flex items-center justify-center gap-6">
                        {/* Target Note */}
                        {currentNote && (
                            <div className="flex flex-col items-center animate-in fade-in zoom-in duration-200">
                                <span className="text-sm font-medium text-emerald-400/80 uppercase tracking-widest mb-4">Play Now</span>
                                <div className="w-32 h-32 rounded-2xl bg-gradient-to-br from-emerald-400 to-cyan-500 p-1 shadow-2xl shadow-emerald-500/20 ring-4 ring-emerald-500/30">
                                    <div className="w-full h-full bg-slate-900 rounded-xl flex flex-col items-center justify-center">
                                        <span className="text-5xl font-bold text-transparent bg-clip-text bg-gradient-to-br from-emerald-400 to-cyan-300">
                                            {currentNote.name}
                                        </span>
                                        <span className="text-slate-400 mt-2 font-mono">MIDI: {currentNote.midi}</span>
                                    </div>
                                </div>
                            </div>
                        )}

                        {/* Lookahead Notes */}
                        {nextNotes.length > 0 && (
                            <div className="flex items-center gap-4 ml-8 opacity-50 relative before:absolute before:-left-6 before:top-1/2 before:-translate-y-1/2 before:w-px before:h-16 before:bg-slate-700">
                                {nextNotes.map((note, idx) => (
                                    <div
                                        key={`${note.midi}-${idx}`}
                                        className="flex flex-col items-center transition-all duration-300"
                                        style={{
                                            transform: `scale(${1 - idx * 0.1})`,
                                            opacity: 1 - idx * 0.2
                                        }}
                                    >
                                        <div className="w-20 h-20 rounded-xl bg-slate-700 flex items-center justify-center border border-slate-600">
                                            <span className="text-xl font-bold text-slate-300">{note.name}</span>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                </div>
            )}
        </div>
    );
}
