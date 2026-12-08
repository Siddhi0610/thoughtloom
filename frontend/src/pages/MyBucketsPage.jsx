import React, { useState } from 'react';
import {
  Sprout,
  Lightbulb,
  Target,
  Sun,
  Plus,
  Pencil,
  Check,
  Lock,
  ChevronRight,
} from 'lucide-react';
import CreateBucketModal from '../components/CreateBucketModal';

const iconMap = {
  sprout: Sprout,
  lightbulb: Lightbulb,
  target: Target,
  sun: Sun,
};

export default function MyBucketsPage({ buckets, setBuckets, onOpenBucketDetail }) {
  const [selectedId, setSelectedId] = useState(buckets[1]?.id || buckets[0]?.id);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [hasUnsavedChanges, setHasUnsavedChanges] = useState(true);
  const [newSubName, setNewSubName] = useState('');
  const [addingSub, setAddingSub] = useState(false);

  const selectedBucket = buckets.find((b) => b.id === selectedId) || buckets[0];
  const totalSubBuckets = buckets.reduce((acc, b) => acc + b.subBuckets.length, 0);

  const handleAddBucket = (newBucket) => {
    setBuckets([...buckets, newBucket]);
    setSelectedId(newBucket.id);
    setHasUnsavedChanges(true);
  };

  const handleAddSubBucket = (e) => {
    e.preventDefault();
    if (!newSubName.trim()) return;
    const updated = buckets.map((b) => {
      if (b.id === selectedBucket.id) {
        return {
          ...b,
          subBuckets: [
            ...b.subBuckets,
            {
              id: 'sub-' + Date.now(),
              name: newSubName.trim(),
              description: 'New thread inside ' + b.name,
              count: 0,
            },
          ],
        };
      }
      return b;
    });
    setBuckets(updated);
    setNewSubName('');
    setAddingSub(false);
    setHasUnsavedChanges(true);
  };

  return (
    <div className="max-w-5xl mx-auto px-6 pt-8 pb-12">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="font-serif-display text-4xl text-[#242529]">
            A place for every thread.
          </h1>
          <p className="text-sm text-[#6B7280] mt-1">
            Bring related thoughts together. Make buckets that feel like you, with a little room to grow.
          </p>
        </div>
        <button
          onClick={() => setIsModalOpen(true)}
          className="px-4 py-2.5 bg-[#383B53] hover:bg-[#2B2E42] text-white text-xs font-medium rounded-lg inline-flex items-center gap-1.5 self-start transition"
        >
          <Plus className="w-3.5 h-3.5" /> Create bucket
        </button>
      </div>

      {/* Subheader Stats */}
      <div className="flex items-center justify-between text-xs text-[#71717A] mb-4">
        <div>
          <span className="font-medium text-[#242529]">My buckets</span> · {buckets.length} buckets · {totalSubBuckets} sub-buckets
        </div>
        <div className="flex items-center gap-1">
          <Lock className="w-3 h-3" /> Only for you
        </div>
      </div>

      {/* Two Column Layout */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
        {/* Left Sidebar: Bucket List */}
        <div className="md:col-span-4 space-y-2.5">
          {buckets.map((bucket) => {
            const IconComponent = iconMap[bucket.icon] || Lightbulb;
            const isSelected = bucket.id === selectedBucket?.id;
            return (
              <button
                key={bucket.id}
                onClick={() => setSelectedId(bucket.id)}
                className={`w-full text-left p-3.5 rounded-xl border transition flex items-center justify-between ${
                  isSelected
                    ? 'bg-[#ECEAE4] border-[#BDB9B0] shadow-sm'
                    : 'bg-[#FAF9F6] border-[#E5E2DC] hover:border-[#CCC8BE]'
                }`}
              >
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-lg bg-[#F5F3EE] border border-[#E5E2DC] flex items-center justify-center text-[#383B53]">
                    <IconComponent className="w-4 h-4" />
                  </div>
                  <div>
                    <p className="text-sm font-medium text-[#242529]">{bucket.name}</p>
                    <p className="text-[11px] text-[#71717A]">
                      {bucket.subBuckets.length} sub-buckets · {bucket.totalThoughts} thoughts
                    </p>
                  </div>
                </div>
                {isSelected && <ChevronRight className="w-4 h-4 text-[#71717A]" />}
              </button>
            );
          })}

          <p className="text-[11px] text-[#8E8E93] pt-2 px-1">
            💡 Start broad. Sub-buckets make room for the smaller threads.
          </p>
        </div>

        {/* Right Panel: Selected Bucket Details */}
        {selectedBucket && (
          <div className="md:col-span-8 bg-[#FAF9F6] border border-[#E5E2DC] rounded-2xl p-6">
            <div className="flex items-start justify-between gap-4 pb-5 border-b border-[#ECEAE4]">
              <div>
                <h2 className="font-serif-display text-3xl text-[#242529]">
                  {selectedBucket.name}
                </h2>
                <p className="text-xs text-[#6B7280] mt-1">{selectedBucket.description}</p>
              </div>
              <div className="text-right">
                <button
                  onClick={() => onOpenBucketDetail(selectedBucket)}
                  className="px-3 py-1.5 rounded-lg border border-[#D8D5CE] text-xs font-medium text-[#242529] hover:bg-[#F5F3EE] inline-flex items-center gap-1.5"
                >
                  Open notes ↗
                </button>
                <p className="text-[11px] text-[#71717A] mt-2">
                  {selectedBucket.totalThoughts} thoughts in this bucket
                </p>
              </div>
            </div>

            {/* Sub-buckets List */}
            <div className="mt-5">
              <p className="text-[10px] uppercase tracking-wider text-[#71717A] font-medium mb-3">
                SUB-BUCKETS · {selectedBucket.subBuckets.length}
              </p>

              <div className="space-y-2.5">
                {selectedBucket.subBuckets.map((sub) => (
                  <div
                    key={sub.id}
                    onClick={() => onOpenBucketDetail(selectedBucket, sub.id)}
                    className="p-3.5 rounded-xl bg-[#F5F3EE]/80 border border-[#E5E2DC] hover:border-[#BDB9B0] cursor-pointer flex items-center justify-between transition"
                  >
                    <div>
                      <p className="text-sm font-medium text-[#242529]">{sub.name}</p>
                      <p className="text-xs text-[#71717A]">{sub.description}</p>
                    </div>
                    <div className="flex items-center gap-3 text-xs text-[#71717A]">
                      <span>{sub.count} thoughts</span>
                      <Pencil className="w-3.5 h-3.5" />
                    </div>
                  </div>
                ))}
              </div>

              {/* Add Sub-bucket Inline Form */}
              {addingSub ? (
                <form onSubmit={handleAddSubBucket} className="mt-3 flex items-center gap-2">
                  <input
                    type="text"
                    value={newSubName}
                    onChange={(e) => setNewSubName(e.target.value)}
                    placeholder="Sub-bucket name..."
                    className="flex-1 px-3 py-1.5 text-xs bg-white border border-[#D8D5CE] rounded-lg focus:outline-none"
                    autoFocus
                  />
                  <button
                    type="submit"
                    className="px-3 py-1.5 bg-[#383B53] text-white text-xs rounded-lg"
                  >
                    Add
                  </button>
                  <button
                    type="button"
                    onClick={() => setAddingSub(false)}
                    className="px-2 py-1.5 text-xs text-[#71717A]"
                  >
                    Cancel
                  </button>
                </form>
              ) : (
                <button
                  onClick={() => setAddingSub(true)}
                  className="mt-4 text-xs font-medium text-[#383B53] hover:underline inline-flex items-center gap-1"
                >
                  <Plus className="w-3.5 h-3.5" /> Add sub-bucket
                </button>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Bottom Save Status Bar */}
      <div className="mt-8 bg-[#FAF9F6] border border-[#E5E2DC] rounded-xl px-5 py-3.5 flex flex-col sm:flex-row items-center justify-between gap-4">
        <div>
          <p className="text-xs font-medium text-[#242529]">Your space, your way.</p>
          <p className="text-[11px] text-[#71717A]">
            {hasUnsavedChanges
              ? 'Unsaved changes. Save to keep your custom buckets and sub-buckets.'
              : 'All changes saved to your workspace.'}
          </p>
        </div>
        <div className="flex items-center gap-3">
          <button
            onClick={() => setHasUnsavedChanges(false)}
            className="px-3.5 py-2 text-xs text-[#52525B] hover:text-[#242529]"
          >
            Discard changes
          </button>
          <button
            onClick={() => setHasUnsavedChanges(false)}
            className="px-4 py-2 bg-[#383B53] hover:bg-[#2B2E42] text-white text-xs font-medium rounded-lg inline-flex items-center gap-1.5 transition"
          >
            <Check className="w-3.5 h-3.5" /> Save
          </button>
        </div>
      </div>

      <CreateBucketModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onCreate={handleAddBucket}
      />
    </div>
  );
}