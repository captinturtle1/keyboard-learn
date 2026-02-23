import { useState, useEffect, useRef } from 'react'
import MIDIConnection from './components/MIDIConnection'
import MIDIUploader from './components/MIDIUploader'
import PracticeMode from './components/PracticeMode'
import { playNote, stopNote, stopAllNotes } from './utils/audio'
import { Music } from 'lucide-react'

function App() {
  const [activeDevice, setActiveDevice] = useState(null)
  const [lastNote, setLastNote] = useState(null)
  const [midiData, setMidiData] = useState(null)

  // Keep track of the current listener to clean it up if device changes
  const activeDeviceRef = useRef(null)

  useEffect(() => {
    // When a new device is selected
    if (activeDevice) {
      // Clean up previous device listener
      if (activeDeviceRef.current) {
        activeDeviceRef.current.onmidimessage = null;
      }

      activeDeviceRef.current = activeDevice;

      activeDevice.onmidimessage = (message) => {
        const command = message.data[0] >> 4;
        const channel = message.data[0] & 0xf;
        const note = message.data[1];
        const velocity = message.data.length > 2 ? message.data[2] : 0;

        // Note On (command 9)
        if (command === 9 && velocity > 0) {
          playNote(note, velocity);
          setLastNote({ note, velocity, type: 'on' });
        }
        // Note Off (command 8, or command 9 with velocity 0)
        else if (command === 8 || (command === 9 && velocity === 0)) {
          stopNote(note);
          setLastNote({ note, velocity, type: 'off' });
        }
      };
    }

    return () => {
      if (activeDeviceRef.current) {
        activeDeviceRef.current.onmidimessage = null;
      }
      stopAllNotes();
    }
  }, [activeDevice]);

  return (
    <div className="min-h-screen bg-slate-900 text-slate-100 p-8 flex flex-col items-center">
      <header className="mb-12 text-center mt-8">
        <div className="flex items-center justify-center gap-4 mb-4">
          <Music className="w-10 h-10 text-emerald-400" />
          <h1 className="text-4xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-emerald-400 to-cyan-400">
            MIDI Keyboard Learn
          </h1>
        </div>
        <p className="text-slate-400 max-w-lg mx-auto">
          Connect your MIDI keyboard, play notes, and practice along with imported songs.
        </p>
      </header>

      <main className="w-full max-w-5xl flex flex-col items-center gap-10">
        <div className="flex flex-col md:flex-row gap-6 w-full max-w-4xl justify-center items-start">
          <MIDIConnection onDeviceSelected={setActiveDevice} />
          <MIDIUploader onMidiLoaded={setMidiData} />
        </div>

        {midiData && (
          <PracticeMode midiData={midiData} currentMidiInputNote={lastNote} />
        )}

        {!midiData && lastNote && (
          <div className="mt-8 p-6 bg-slate-800 rounded-xl border border-slate-700 w-full max-w-md text-center">
            <h3 className="text-lg font-medium text-slate-300 mb-2">Last Note Activity</h3>
            <div className="flex items-center justify-center gap-8">
              <div className="flex flex-col">
                <span className="text-sm text-slate-500 uppercase tracking-wider">Note</span>
                <span className="text-3xl font-bold text-emerald-400">{lastNote.note}</span>
              </div>
              <div className="flex flex-col">
                <span className="text-sm text-slate-500 uppercase tracking-wider">Velocity</span>
                <span className="text-3xl font-bold text-cyan-400">{lastNote.velocity}</span>
              </div>
              <div className="flex flex-col">
                <span className="text-sm text-slate-500 uppercase tracking-wider">Status</span>
                <span className={`text-xl font-bold mt-1 ${lastNote.type === 'on' ? 'text-amber-400' : 'text-slate-500'}`}>
                  {lastNote.type.toUpperCase()}
                </span>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  )
}

export default App
