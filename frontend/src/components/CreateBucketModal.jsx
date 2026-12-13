import React, { useState } from 'react';
import { X, Target, Sprout, Lightbulb, Heart, Sun, BookOpen, Info } from 'lucide-react';

const symbols = [
  { id: 'target', icon: Target },
  { id: 'sprout', icon: Sprout },
  { id: 'lightbulb', icon: Lightbulb },
  { id: 'heart', icon: Heart },
  { id: 'sun', icon: Sun },
  { id: 'book', icon: BookOpen },
];

export default function CreateBucketModal({ isOpen, onClose, onCreate }) {
  const [name, setName] = useState('Places & adventures');
  const [description, setDescription] = useState('Places I dream of going, and moments I want to remember.');
  const [selectedSymbol, setSelectedSymbol] = useState('target');

  if (!isOpen) return null;

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!name.trim()) return;
    onCreate({
      id: name.toLowerCase().replace(/\s+/g, '-') + '-' + Date.now(),
      name: name.trim(),
      description: description.trim() || 'A quiet space for related thoughts.',
      icon: selectedSymbol,
      totalThoughts: 0,
      subBuckets: [],
    });
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/30 backdrop-blur-[1px] flex items-center justify-center p-4">
      <div className="bg-[#FAF9F6] border border-[#E5E2DC] rounded-2xl max-w-md w-full p-7 shadow-xl relative">
        <button
          onClick={onClose}
          className="absolute top-5 right-5 text-[#71717A] hover:text-[#242529]"
        >
          <X className="w-4 h-4" />
        </button>

        <p className="text-[10px] uppercase tracking-widest text-[#71717A] font-medium mb-1">
          A LITTLE ROOM FOR YOUR THOUGHTS
        </p>
        <h2 className="font-serif-display text-3xl text-[#242529] mb-1">
          Start a new bucket.
        </h2>
        <p className="text-xs text-[#6B7280] mb-5">
          Give a thread in your life a place of its own. You can add sub-buckets whenever you need.
        </p>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-medium text-[#242529] mb-1">
              Bucket name
            </label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full px-3 py-2 text-sm bg-white border border-[#D8D5CE] rounded-lg focus:outline-none focus:border-[#383B53]"
              placeholder="e.g., Places & adventures"
            />
            <p className="text-[11px] text-[#8E8E93] mt-1">
              Keep it simple. A name that makes sense to you.
            </p>
          </div>

          <div>
            <label className="block text-xs font-medium text-[#242529] mb-1">
              Description <span className="text-[#8E8E93] font-normal">(optional)</span>
            </label>
            <input
              type="text"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full px-3 py-2 text-sm bg-white border border-[#D8D5CE] rounded-lg focus:outline-none focus:border-[#383B53]"
              placeholder="What belongs here?"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-[#242529] mb-2">
              Choose a symbol
            </label>
            <div className="flex items-center gap-2">
              {symbols.map(({ id, icon: IconComponent }) => (
                <button
                  type="button"
                  key={id}
                  onClick={() => setSelectedSymbol(id)}
                  className={`w-9 h-9 rounded-lg border flex items-center justify-center transition ${
                    selectedSymbol === id
                      ? 'border-[#383B53] bg-[#ECEAE4] text-[#383B53]'
                      : 'border-[#E5E2DC] bg-white text-[#71717A] hover:border-[#BDB9B0]'
                  }`}
                >
                  <IconComponent className="w-4 h-4" />
                </button>
              ))}
            </div>
          </div>

          <div className="bg-[#F2F0EA] rounded-lg p-3 flex items-start gap-2 text-[11px] text-[#6B7280]">
            <Info className="w-4 h-4 text-[#71717A] shrink-0 mt-0.5" />
            <span>
              This adds the bucket to your layout. Choose <strong>Save</strong> on the overview to keep your changes.
            </span>
          </div>

          <div className="flex items-center justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-xs font-medium text-[#52525B] hover:text-[#242529]"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 text-xs font-medium bg-[#383B53] text-white rounded-lg hover:bg-[#2C2F42] transition"
            >
              Create bucket
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}