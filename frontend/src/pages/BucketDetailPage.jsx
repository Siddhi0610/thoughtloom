import React, { useState } from 'react';
import { ArrowLeft, Lightbulb, Mic, Sparkles, Lock } from 'lucide-react';

export default function BucketDetailPage({
  bucket,
  initialSubBucketId,
  notes,
  onBack,
  onGoToCapture,
}) {
  const [activeSubId, setActiveSubId] = useState(initialSubBucketId || 'writing-ideas');
  const [selectedNote, setSelectedNote] = useState(null);

  const filteredNotes =
    activeSubId === 'all'
      ? notes.filter((n) => n.bucketId === bucket.id)
      : notes.filter((n) => n.subBucketId === activeSubId);

  const activeSub = bucket.subBuckets.find((s) => s.id === activeSubId);

  return (
    <div className="max-w-5xl mx-auto px-6 pt-8 pb-12">
      {/* Back link */}
      <button
        onClick={onBack}
        className="text-xs text-[#6B7280] hover:text-[#242529] inline-flex items-center gap-1.5 mb-5"
      >
        <ArrowLeft className="w-3.5 h-3.5" /> Back to all buckets
      </button>

      {/* Bucket Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
        <div>
          <div className="flex items-center gap-2.5">
            <Lightbulb className="w-6 h-6 text-[#383B53]" />
            <h1 className="font-serif-display text-4xl text-[#242529]">{bucket.name}</h1>
          </div>
          <p className="text-sm text-[#6B7280] mt-1">{bucket.description}</p>
        </div>
        <button
          onClick={onGoToCapture}
          className="px-4 py-2.5 bg-[#383B53] hover:bg-[#2B2E42] text-white text-xs font-medium rounded-lg inline-flex items-center gap-1.5 self-start transition"
        >
          <Mic className="w-3.5 h-3.5" /> Capture a thought
        </button>
      </div>

      {/* Sub-bucket Filter Pills */}
      <div className="flex flex-wrap items-center gap-2 pb-5 border-b border-[#E5E2DC]">
        <button
          onClick={() => setActiveSubId('all')}
          className={`px-3 py-1.5 rounded-lg text-xs transition ${
            activeSubId === 'all'
              ? 'bg-[#383B53] text-white font-medium'
              : 'text-[#6B7280] hover:bg-[#ECEAE4]'
          }`}
        >
          All notes · {bucket.totalThoughts}
        </button>
        {bucket.subBuckets.map((sub) => (
          <button
            key={sub.id}
            onClick={() => setActiveSubId(sub.id)}
            className={`px-3 py-1.5 rounded-lg text-xs transition ${
              activeSubId === sub.id
                ? 'bg-[#383B53] text-white font-medium'
                : 'text-[#6B7280] hover:bg-[#ECEAE4]'
            }`}
          >
            {sub.name} · {sub.count}
          </button>
        ))}
      </div>

      {/* Active Sub-bucket Title Bar */}
      <div className="flex items-center justify-between text-xs text-[#71717A] my-5">
        <div>
          <span className="font-medium text-[#242529]">
            {activeSub ? activeSub.name : 'All notes'}
          </span>{' '}
          {activeSub && `· ${activeSub.description}`}
        </div>
        <span>Newest first ⌄</span>
      </div>

      {/* Note Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
        {filteredNotes.map((note) => (
          <div
            key={note.id}
            onClick={() => setSelectedNote(note)}
            className="bg-[#ECEAE4]/70 hover:bg-[#ECEAE4] border border-[#DFDCD4] rounded-2xl p-5 flex flex-col justify-between min-h-[190px] cursor-pointer transition group"
          >
            <div>
              <div className="flex items-center justify-between text-[10px] text-[#71717A] mb-3">
                <span className="inline-flex items-center gap-1">
                  <Sparkles className="w-3 h-3 text-[#383B53]" /> AI-generated title
                </span>
                <span className="opacity-60 group-hover:opacity-100">↻</span>
              </div>
              <h3 className="font-serif-display text-2xl text-[#242529] leading-snug mb-2">
                {note.title}
              </h3>
              <span className="text-[11px] text-[#6B7280]">{note.tag}</span>
            </div>

            <div className="text-[11px] text-[#8E8E93] pt-4 border-t border-[#E2DFD7] mt-4">
              {note.date} · {note.duration}
            </div>
          </div>
        ))}

        {/* Empty Slot Card ("A little room for the next idea.") */}
        <button
          onClick={onGoToCapture}
          className="border border-dashed border-[#CCC8BE] hover:border-[#383B53] rounded-2xl p-5 flex flex-col items-center justify-center text-center min-h-[190px] transition group"
        >
          <div className="w-8 h-8 rounded-full bg-[#ECEAE4] flex items-center justify-center text-[#383B53] mb-3 group-hover:scale-105 transition">
            <Mic className="w-4 h-4" />
          </div>
          <p className="font-serif-display text-lg text-[#242529]">
            A little room for the next idea.
          </p>
          <span className="text-xs text-[#6B7280] mt-1 group-hover:text-[#383B53]">
            Capture a thought →
          </span>
        </button>
      </div>

      {/* Footer Note Hint */}
      <div className="flex items-center justify-between text-[11px] text-[#71717A] mt-6">
        <span>↻ Click a note to read the full thought.</span>
        <span className="inline-flex items-center gap-1">
          <Lock className="w-3 h-3" /> Only for you
        </span>
      </div>

      {/* Transcript Reader Modal */}
      {selectedNote && (
        <div
          onClick={() => setSelectedNote(null)}
          className="fixed inset-0 z-50 bg-black/30 flex items-center justify-center p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="bg-[#FAF9F6] border border-[#E5E2DC] rounded-2xl max-w-lg w-full p-6 shadow-xl"
          >
            <p className="text-[11px] text-[#71717A] mb-1">
              {selectedNote.date} · {selectedNote.duration}
            </p>
            <h2 className="font-serif-display text-3xl text-[#242529] mb-4">
              {selectedNote.title}
            </h2>
            <p className="text-sm text-[#3F3F46] leading-relaxed bg-[#F5F3EE] p-4 rounded-xl border border-[#E5E2DC]">
              "{selectedNote.transcript}"
            </p>
            <div className="mt-5 flex justify-end">
              <button
                onClick={() => setSelectedNote(null)}
                className="px-4 py-2 bg-[#383B53] text-white text-xs rounded-lg"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}