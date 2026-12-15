import React, { useState, useEffect, useRef } from 'react';
import { Mic, Pause, Play, Square, Lock, RefreshCw, Sparkles, CheckCircle2 } from 'lucide-react';
import { uploadAudio, getThought } from '../api';

const MAX_SECONDS = 600; // 10 minutes, matches the "Up to 10 minutes" text

export default function CapturePage({ onSaveThought }) {
  // States: 'ready' | 'recording' | 'transcribing' (now means uploading) | 'saved'
  const [stage, setStage] = useState('ready');
  const [seconds, setSeconds] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [error, setError] = useState('');
  const [thoughtId, setThoughtId] = useState(null);   // id returned by the backend
  const [thought, setThought] = useState(null);       // latest copy from the backend
  const [transcript, setTranscript] = useState('');   // editable text in the Review step
  const [title, setTitle] = useState('');
  const [summary, setSummary] = useState('');
  const [classification, setClassification] = useState('');

  // Refs hold values that must survive between renders without causing re-renders
  const recorderRef = useRef(null);
  const streamRef = useRef(null);
  const chunksRef = useRef([]);
  const discardRef = useRef(false);
  const secondsRef = useRef(0);

  useEffect(() => {
    secondsRef.current = seconds;
  }, [seconds]);

  // Real timer: only counts while recording and not paused
  useEffect(() => {
    if (stage !== 'recording' || isPaused) return;
    const timer = setInterval(() => setSeconds((s) => s + 1), 1000);
    return () => clearInterval(timer);
  }, [stage, isPaused]);

  // Auto-stop at the maximum length
  useEffect(() => {
    if (stage === 'recording' && seconds >= MAX_SECONDS) stopRecording();
  }, [seconds, stage]);

  // Ask the backend every 2 seconds whether transcription has finished
  useEffect(() => {
   if (stage !== 'transcribing' || !thoughtId) return;

   let stopped = false;
   const startedAt = Date.now();

   const timer = setInterval(async () => {
    try {
      const t = await getThought(thoughtId);
      if (stopped) return;
      setThought(t);

      
      if (t.status === 'done' || t.status === 'ai_failed') {
      clearInterval(timer);
      setTranscript(t.transcript || '');
      setTitle(t.title || 'Voice note');
      setSummary(t.summary || '');
      setClassification(t.classification || 'Other');
      setStage('review');
      }else if (t.status === 'failed') {
        clearInterval(timer);
        setError(`Transcription failed: ${t.error || 'unknown error'}`);
        setStage('ready');
      } else if (Date.now() - startedAt > 5 * 60 * 1000) {
        clearInterval(timer);
        setError('Transcription is taking too long. Please try again.');
        setStage('ready');
      }
    } catch {
      // a single failed request (network blip) shouldn't end the wait; try again next tick
    }
  }, 2000);

  return () => {
    stopped = true;
    clearInterval(timer);
  };
 }, [stage, thoughtId]);

  // If the user leaves this tab mid-recording, stop the mic and throw the audio away
  useEffect(() => {
    return () => {
      discardRef.current = true;
      if (recorderRef.current && recorderRef.current.state !== 'inactive') {
        recorderRef.current.stop();
      }
      streamRef.current?.getTracks().forEach((t) => t.stop());
    };
  }, []);

  const formatTime = (totalSecs) => {
    const mins = String(Math.floor(totalSecs / 60)).padStart(2, '0');
    const secs = String(totalSecs % 60).padStart(2, '0');
    return `${mins}:${secs}`;
  };

  // Runs automatically when the recorder has fully stopped
  const handleRecorderStop = async () => {
    // Turn off the microphone (removes the browser's "recording" indicator)
    streamRef.current?.getTracks().forEach((t) => t.stop());

    if (discardRef.current) {
      chunksRef.current = [];
      return;
    }

    const blob = new Blob(chunksRef.current, { type: 'audio/webm' });
    // The backend checks the file extension, so the name must end in .webm
    const file = new File([blob], 'recording.webm', { type: 'audio/webm' });

    try {
  const created = await uploadAudio(file);
  setThought(created);
  setThoughtId(created.id);   // the polling effect starts now; the stage is already 'transcribing'
   } catch (err) {
  setError(`Upload failed: ${err.message}`);
  setStage('ready');
   }
  };

  const startRecording = async () => {
    setError('');
    setThoughtId(null);
    setThought(null);
    setTranscript('');
    setTitle('');
    setSummary('');
    setClassification('');
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;

      const options = MediaRecorder.isTypeSupported('audio/webm')
        ? { mimeType: 'audio/webm' }
        : undefined; // Safari can't do webm; see note below the code
      const recorder = new MediaRecorder(stream, options);

      chunksRef.current = [];
      discardRef.current = false;
      recorder.ondataavailable = (e) => {
        if (e.data.size > 0) chunksRef.current.push(e.data);
      };
      recorder.onstop = handleRecorderStop;

      recorder.start();
      recorderRef.current = recorder;

      setSeconds(0);
      setIsPaused(false);
      setStage('recording');
    } catch (err) {
      setError('Could not access the microphone. Allow microphone permission and try again.');
    }
  };

  const togglePause = () => {
    const recorder = recorderRef.current;
    if (!recorder) return;
    if (isPaused) recorder.resume();
    else recorder.pause();
    setIsPaused(!isPaused);
  };

  const stopRecording = () => {
    const recorder = recorderRef.current;
    if (recorder && recorder.state !== 'inactive') {
      setStage('transcribing'); // shows the "uploading" screen
      recorder.stop();          // triggers handleRecorderStop
    }
  };

  const handleSave = () => {
  onSaveThought({
    id: thought.id,
    bucketId: 'creative-sparks',      // TEMPORARY: bucket choice not decided yet
    subBucketId: 'writing-ideas',     // TEMPORARY
    title: title.trim() || 'Voice note',
    tag: classification || 'Thought',
    date: new Date().toLocaleDateString('en-GB', {
      day: 'numeric', month: 'short', year: 'numeric',
    }),
    duration: `${formatTime(Math.round(thought.duration || secondsRef.current))} voice note`,
    transcript,
  });
  setStage('saved');
 };

  const discardRecording = () => {
    discardRef.current = true;
    const recorder = recorderRef.current;
    if (recorder && recorder.state !== 'inactive') recorder.stop();
    setStage('ready');
  };

  const currentStep = stage === 'saved' ? 3 : stage === 'review' ? 2 : 1;

  return (
    <div className="max-w-3xl mx-auto px-6 pt-8 pb-12 text-center">
      {/* Stepper */}
      <div className="flex items-center justify-center gap-6 text-xs mb-6">
        <div className={`flex items-center gap-1.5 ${currentStep === 1 ? 'text-[#242529] font-medium' : 'text-[#8E8E93]'}`}>
          <span className={`w-4 h-4 rounded-full text-[10px] flex items-center justify-center ${currentStep === 1 ? 'bg-[#383B53] text-white' : 'bg-[#E5E2DC]'}`}>
            1
          </span>
          Capture
        </div>
        <div className={`flex items-center gap-1.5 ${currentStep === 2 ? 'text-[#242529] font-medium' : 'text-[#8E8E93]'}`}>
          <span className={`w-4 h-4 rounded-full text-[10px] flex items-center justify-center ${currentStep === 2 ? 'bg-[#383B53] text-white' : 'bg-[#E5E2DC]'}`}>
            2
          </span>
          Review
        </div>
        <div className={`flex items-center gap-1.5 ${currentStep === 3 ? 'text-[#242529] font-medium' : 'text-[#8E8E93]'}`}>
          <span className={`w-4 h-4 rounded-full text-[10px] flex items-center justify-center ${currentStep === 3 ? 'bg-[#383B53] text-white' : 'bg-[#E5E2DC]'}`}>
            3
          </span>
          Saved
        </div>
      </div>

      {/* Dynamic Headings */}
      {stage === 'ready' && (
        <>
          <h1 className="font-serif-display text-4xl sm:text-5xl text-[#242529] mb-2">
            A thought begins here.
          </h1>
          <p className="text-sm text-[#6B7280] mb-8">
            Say it as it comes. We'll turn your voice into something you can come back to.
          </p>
        </>
      )}

      {stage === 'recording' && (
        <>
          <h1 className="font-serif-display text-4xl sm:text-5xl text-[#242529] mb-2">
            Let your thoughts unfold.
          </h1>
          <p className="text-sm text-[#6B7280] mb-8">
            You don't have to find the right words. Just keep going.
          </p>
        </>
      )}

      {stage === 'transcribing' && (
        <>
          <h1 className="font-serif-display text-4xl sm:text-5xl text-[#242529] mb-2">
            Saving your recording.
          </h1>
          <p className="text-sm text-[#6B7280] mb-8">
            Your recording is complete. We're uploading it now.
          </p>
        </>
      )}
      {stage === 'review' && (
       <>
       <h1 className="font-serif-display text-4xl sm:text-5xl text-[#242529] mb-2">
        Here's what we heard.
       </h1>
       <p className="text-sm text-[#6B7280] mb-8">
        Read it through and fix anything that sounds off before saving.
       </p>
       </>
      )}

      {stage === 'saved' && (
        <>
          <h1 className="font-serif-display text-4xl sm:text-5xl text-[#242529] mb-2">
            Your thought is safe.
          </h1>
          <p className="text-sm text-[#6B7280] mb-8">
            Your audio has been saved.
          </p>
        </>
      )}
      {error && (
        <p className="mb-4 text-sm text-red-600">{error}</p>
      )}

      {/* Main Card */}
      <div className="bg-[#ECEAE4]/70 border border-[#E2DFD7] rounded-2xl p-6 sm:p-8 shadow-sm">
        {/* Card Header */}
                <div className="flex items-center justify-between text-[11px] text-[#71717A] mt-8 pt-4 border-t border-[#E2DFD7]">
          <span>
            {stage === 'ready' && 'No need to rehearse. A passing thought is enough.'}
            {stage === 'recording' && 'Microphone'}
            {stage === 'transcribing' && 'Keep this page open until the upload finishes.'}
            {stage === 'saved' && 'Private & encrypted'}
            {stage === 'review' && 'Ready to review'}
          </span>
          {stage === 'recording' ? (
            <button
              onClick={discardRecording}
              className="text-[#71717A] hover:text-red-600 underline"
            >
              Discard recording
            </button>
          ) : (
            <span>Up to 10 minutes</span>
          )}
        </div>

        {/* STAGE 1: READY */}
        {stage === 'ready' && (
          <div className="py-6 flex flex-col items-center">
            <button
              onClick={startRecording}
              className="w-20 h-20 rounded-full bg-[#383B53] hover:bg-[#2B2E42] text-white flex items-center justify-center shadow-md transition transform hover:scale-105 mb-5"
            >
              <Mic className="w-7 h-7" />
            </button>
            <p className="text-sm font-medium text-[#242529]">Record a thought</p>
            <p className="text-xs text-[#71717A] mt-1">Click the microphone to begin</p>
            <p className="text-[11px] text-[#8E8E93] mt-2">
              or press <kbd className="px-1.5 py-0.5 bg-[#E5E2DC] rounded text-[#52525B]">Space</kbd>
            </p>
          </div>
        )}

        {/* STAGE 2: RECORDING */}
        {stage === 'recording' && (
          <div className="py-2 flex flex-col items-center">
            <div className="text-4xl font-light tracking-wider text-[#242529] mb-1">
              {formatTime(seconds)}
            </div>
            <p className="text-[11px] text-[#71717A] mb-6">of 10:00 · Microphone is on</p>

            {/* Audio Waveform Visual (decorative) */}
            <div className="flex items-center justify-center gap-1 h-10 mb-6">
              {[24, 40, 18, 52, 36, 64, 28, 48, 70, 32, 56, 42, 22, 60, 38, 46, 26, 50, 30, 20].map((h, i) => (
                <span
                  key={i}
                  style={{ height: isPaused ? '8px' : `${h}%` }}
                  className="w-1 bg-[#383B53] rounded-full transition-all duration-300"
                />
              ))}
            </div>

            {/* Pause & Stop Buttons */}
            <div className="flex items-center gap-3 mb-3">
              <button
                onClick={togglePause}
                className="px-4 py-2 rounded-lg border border-[#D8D5CE] bg-[#F5F3EE] text-xs font-medium text-[#242529] flex items-center gap-1.5 hover:bg-white transition"
              >
                {isPaused ? <Play className="w-3.5 h-3.5" /> : <Pause className="w-3.5 h-3.5" />}
                {isPaused ? 'Resume' : 'Pause'}
              </button>
              <button
                onClick={stopRecording}
                className="px-5 py-2 rounded-lg bg-[#383B53] text-white text-xs font-medium flex items-center gap-1.5 hover:bg-[#2B2E42] transition"
              >
                <Square className="w-3 h-3 fill-current" />
                Stop recording
              </button>
            </div>
            <p className="text-[11px] text-[#8E8E93] mb-6">
              Pause if you need a moment · Stop when you're ready to save
            </p>

            {/* Preview box (no live transcription exists yet) */}
            <div className="w-full bg-[#F5F3EE] border border-[#E2DFD7] rounded-xl p-4 text-left">
              <div className="flex items-center justify-between text-[10px] uppercase tracking-wider text-[#71717A] mb-1.5">
                <span>YOUR WORDS</span>
              </div>
              <p className="text-sm italic text-[#3F3F46]">
                Your words will appear here after transcription.
              </p>
            </div>
          </div>
        )}

        {/* STAGE 3: UPLOADING */}
        {stage === 'transcribing' && (
          <div className="py-6 flex flex-col items-center max-w-md mx-auto">
            <div className="w-12 h-12 rounded-xl bg-[#E5E2DC] flex items-center justify-center text-[#383B53] mb-4">
              <Sparkles className="w-5 h-5 animate-pulse" />
            </div>
            <p className="text-base font-medium text-[#242529]">Saving your recording...</p>
            <p className="text-xs text-[#71717A] mt-1 mb-6">This should only take a moment.</p>

            <p className="text-xs text-[#52525B] mb-3">
             {thought?.status === 'analyzing'
             ? 'Giving it a title and summary…'
             : thought?.status === 'transcribing'
             ? 'Transcribing your audio…'
             : 'Uploading your audio…'}
            </p>

            <div className="w-full bg-[#F5F3EE] border border-[#E2DFD7] rounded-xl p-3.5 text-left text-xs">
              <div className="font-medium text-[#242529]">Your original audio is safe.</div>
              <div className="text-[11px] text-[#71717A] mt-0.5">
                Transcription will be added once the team connects it.
              </div>
            </div>
          </div>
        )}
        {stage === 'review' && (
         <div className="py-2 flex flex-col items-center">
          {thought?.status === 'ai_failed' && (
  <p className="w-full text-left text-xs text-amber-700 mb-3">
    The AI couldn't generate a title and summary this time. You can still save your thought.
  </p>
)}
<input
  value={title}
  onChange={(e) => setTitle(e.target.value)}
  className="w-full mb-3 bg-[#F5F3EE] border border-[#E2DFD7] rounded-xl px-4 py-2.5 text-base font-medium text-left text-[#242529] focus:outline-none focus:border-[#383B53]"
/>
<div className="w-full text-left mb-3">
  <span className="inline-block px-2.5 py-1 rounded-full bg-[#E5E2DC] text-[11px] text-[#52525B]">
    {classification}
  </span>
</div>
{summary && (
  <p className="w-full text-left text-xs text-[#52525B] mb-3">
    <span className="font-medium text-[#242529]">Summary: </span>{summary}
  </p>
)}
         <textarea
         value={transcript}
         onChange={(e) => setTranscript(e.target.value)}
         rows={8}
         className="w-full bg-[#F5F3EE] border border-[#E2DFD7] rounded-xl p-4 text-sm text-left text-[#242529] focus:outline-none focus:border-[#383B53]"
         />
         <p className="text-[11px] text-[#71717A] mt-2 self-start">
          Language: {thought?.language} · {thought?.duration}s
         </p>
         <div className="flex items-center gap-3 mt-5">
          <button
           onClick={() => setStage('ready')}
           className="px-4 py-2 rounded-lg border border-[#D8D5CE] bg-[#F5F3EE] text-xs font-medium text-[#242529] hover:bg-white transition"
           >
        Discard
      </button>
      <button
        onClick={handleSave}
        disabled={!transcript.trim()}
        className="px-5 py-2 rounded-lg bg-[#383B53] text-white text-xs font-medium hover:bg-[#2B2E42] transition disabled:opacity-50"
      >
        Save thought
      </button>
    </div>
  </div>
)}

        {stage === 'saved' && (
          <div className="py-8 flex flex-col items-center">
            <CheckCircle2 className="w-12 h-12 text-[#383B53] mb-3" />
            <div className="text-base font-medium text-[#242529] mb-1">"{title}"</div>
            <div className="text-xs text-[#71717A] mb-6 max-w-md line-clamp-2">{transcript}</div>
            <button
              onClick={() => setStage('ready')}
              className="px-4 py-2 rounded-lg bg-[#383B53] text-white text-xs font-medium hover:bg-[#2B2E42] transition"
            >
              Record another thought
            </button>
          </div>
        )}

        <div className="flex items-center justify-between text-[11px] text-[#71717A] mt-8 pt-4 border-t border-[#E2DFD7]">
          <span>
            {stage === 'ready' && 'No need to rehearse. A passing thought is enough.'}
            {stage === 'recording' && 'MacBook microphone'}
            {stage === 'transcribing' && 'Keep this page open. Your transcript will appear here.'}
            {stage === 'saved' && 'Private & encrypted'}
          </span>
          {stage === 'recording' ? (
            <button
              onClick={discardRecording}
              className="text-[#71717A] hover:text-red-600 underline"
            >
              Discard recording
            </button>
          ) : (
            <span>Up to 10 minutes</span>
          )}
        </div>
      </div>

      {stage === 'ready' && (
        <div className="mt-5 bg-[#ECEAE4]/50 border border-[#E2DFD7] rounded-xl px-5 py-4 flex items-center justify-between text-left">
          <div>
            <div className="text-[10px] uppercase tracking-wider text-[#71717A] font-medium">
              A SMALL PLACE TO START
            </div>
            <div className="font-serif-display text-lg text-[#242529] mt-0.5">
              What has been taking up space in your mind today?
            </div>
          </div>
          <button className="p-2 text-[#71717A] hover:text-[#242529]">
            <RefreshCw className="w-4 h-4" />
          </button>
        </div>
      )}

      <div className="mt-6 text-[11px] text-[#71717A] flex items-center justify-center gap-1.5">
        <Lock className="w-3 h-3" /> A little space for your mind. Your thoughts stay private.
      </div>
    </div>
  );
}