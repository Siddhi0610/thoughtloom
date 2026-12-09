import React, { useState, useEffect } from 'react';
import { Mic, Pause, Play, Square, Lock, RefreshCw, Sparkles, CheckCircle2 } from 'lucide-react';

export default function CapturePage({ onSaveThought }) {
  // States: 'ready' | 'recording' | 'transcribing' | 'saved'
  const [stage, setStage] = useState('ready');
  const [seconds, setSeconds] = useState(42);
  const [isPaused, setIsPaused] = useState(false);
  const [progress, setProgress] = useState(68);

  // Timer during recording
  useEffect(() => {
    if (stage !== 'recording' || isPaused) return;
    const timer = setInterval(() => {
      setSeconds((s) => s + 1);
    }, 1000);
    return () => clearInterval(timer);
  }, [stage, isPaused]);

  // Simulated transcription progress
  useEffect(() => {
    if (stage !== 'transcribing') return;
    setProgress(35);
    const interval = setInterval(() => {
      setProgress((prev) => {
        if (prev >= 100) {
          clearInterval(interval);
          setTimeout(() => {
            onSaveThought({
              id: 'note-' + Date.now(),
              bucketId: 'creative-sparks',
              subBucketId: 'writing-ideas',
              title: 'Starting the day without reaching for my phone',
              tag: 'Morning reflection',
              date: '8 Dec 2026',
              duration: `${formatTime(seconds)} voice note`,
              transcript:
                'I want to try starting the day without reaching for my phone. Maybe just ten minutes with a coffee and a notebook...',
            });
            setStage('saved');
          }, 500);
          return 100;
        }
        return prev + 15;
      });
    }, 600);
    return () => clearInterval(interval);
  }, [stage]);

  const formatTime = (totalSecs) => {
    const mins = String(Math.floor(totalSecs / 60)).padStart(2, '0');
    const secs = String(totalSecs % 60).padStart(2, '0');
    return `${mins}:${secs}`;
  };

  const currentStep = stage === 'saved' ? 3 : 1;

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
        <div className="flex items-center gap-1.5 text-[#8E8E93]">
          <span className="w-4 h-4 rounded-full bg-[#E5E2DC] text-[10px] flex items-center justify-center">2</span>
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
            Giving your thought a little shape.
          </h1>
          <p className="text-sm text-[#6B7280] mb-8">
            Your recording is complete. We're turning it into words, without changing your voice.
          </p>
        </>
      )}

      {stage === 'saved' && (
        <>
          <h1 className="font-serif-display text-4xl sm:text-5xl text-[#242529] mb-2">
            Your thought is safe.
          </h1>
          <p className="text-sm text-[#6B7280] mb-8">
            Added to Creative sparks → Writing ideas.
          </p>
        </>
      )}

      {/* Main Card */}
      <div className="bg-[#ECEAE4]/70 border border-[#E2DFD7] rounded-2xl p-6 sm:p-8 shadow-sm">
        {/* Card Header */}
        <div className="flex items-center justify-between text-xs text-[#6B7280] mb-8">
          <span className="font-medium text-[#242529]">
            New thought {stage === 'transcribing' ? `· ${formatTime(seconds)}` : ''}
          </span>
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#F5F3EE] border border-[#E2DFD7] text-[11px]">
            <span className={`w-1.5 h-1.5 rounded-full ${stage === 'recording' ? 'bg-red-500 animate-pulse' : 'bg-[#71717A]'}`} />
            {stage === 'ready' && 'Ready when you are'}
            {stage === 'recording' && (isPaused ? 'Paused' : 'Recording')}
            {stage === 'transcribing' && 'Transcribing'}
            {stage === 'saved' && 'Saved'}
          </span>
        </div>

        {/* STAGE 1: READY */}
        {stage === 'ready' && (
          <div className="py-6 flex flex-col items-center">
            <button
              onClick={() => {
                setSeconds(0);
                setStage('recording');
              }}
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

            {/* Audio Waveform Visual */}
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
                onClick={() => setIsPaused(!isPaused)}
                className="px-4 py-2 rounded-lg border border-[#D8D5CE] bg-[#F5F3EE] text-xs font-medium text-[#242529] flex items-center gap-1.5 hover:bg-white transition"
              >
                {isPaused ? <Play className="w-3.5 h-3.5" /> : <Pause className="w-3.5 h-3.5" />}
                {isPaused ? 'Resume' : 'Pause'}
              </button>
              <button
                onClick={() => setStage('transcribing')}
                className="px-5 py-2 rounded-lg bg-[#383B53] text-white text-xs font-medium flex items-center gap-1.5 hover:bg-[#2B2E42] transition"
              >
                <Square className="w-3 h-3 fill-current" />
                Stop recording
              </button>
            </div>
            <p className="text-[11px] text-[#8E8E93] mb-6">
              Press Space to pause · Stop when you're ready to review
            </p>

            {/* Live Preview Box */}
            <div className="w-full bg-[#F5F3EE] border border-[#E2DFD7] rounded-xl p-4 text-left">
              <div className="flex items-center justify-between text-[10px] uppercase tracking-wider text-[#71717A] mb-1.5">
                <span>PICKING UP YOUR WORDS</span>
                <span className="text-[#383B53] font-medium">● Live preview</span>
              </div>
              <p className="text-sm italic text-[#3F3F46]">
                "I want to try starting the day without reaching for my phone. Maybe just ten minutes with a coffee and a notebook..."
              </p>
            </div>
          </div>
        )}

        {/* STAGE 3: TRANSCRIBING */}
        {stage === 'transcribing' && (
          <div className="py-6 flex flex-col items-center max-w-md mx-auto">
            <div className="w-12 h-12 rounded-xl bg-[#E5E2DC] flex items-center justify-center text-[#383B53] mb-4">
              <Sparkles className="w-5 h-5 animate-pulse" />
            </div>
            <p className="text-base font-medium text-[#242529]">Finding the words...</p>
            <p className="text-xs text-[#71717A] mt-1 mb-6">This usually takes less than a minute.</p>

            <div className="w-full flex items-center justify-between text-xs text-[#52525B] mb-1.5">
              <span>Transcribing your audio</span>
              <span>{progress}%</span>
            </div>
            <div className="w-full h-1.5 bg-[#DCD9D0] rounded-full overflow-hidden mb-3">
              <div
                className="h-full bg-[#383B53] transition-all duration-300"
                style={{ width: `${progress}%` }}
              />
            </div>
            <div className="w-full bg-[#F5F3EE] border border-[#E2DFD7] rounded-xl p-3.5 text-left text-xs">
              <div className="font-medium text-[#242529]">Your original audio is safe.</div>
              <div className="text-[11px] text-[#71717A] mt-0.5">
                You will be able to listen back and edit every word before saving.
              </div>
            </div>
          </div>
        )}

        {stage === 'saved' && (
          <div className="py-8 flex flex-col items-center">
            <CheckCircle2 className="w-12 h-12 text-[#383B53] mb-3" />
            <div className="text-base font-medium text-[#242529] mb-1">
              "Starting the day without reaching for my phone"
            </div>
            <div className="text-xs text-[#71717A] mb-6">Saved to your Creative sparks bucket.</div>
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
              onClick={() => setStage('ready')}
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