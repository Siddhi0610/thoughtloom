import React from 'react';
import { AudioWaveform } from 'lucide-react';

export default function Navbar({ activeTab, setActiveTab, onResetDetail }) {
  const handleTabClick = (tab) => {
    setActiveTab(tab);
    if (onResetDetail) onResetDetail();
  };

  return (
    <header className="w-full border-b border-[#E5E2DC] bg-[#F5F3EE]/90 backdrop-blur-sm sticky top-0 z-30">
      <div className="max-w-5xl mx-auto px-6 h-16 flex items-center justify-between">
        {/* Brand Logo */}
        <button
          onClick={() => handleTabClick('capture')}
          className="flex items-center gap-2 text-[#242529] hover:opacity-80 transition"
        >
          <AudioWaveform className="w-5 h-5 text-[#4A4E69]" />
          <span className="font-serif-display text-2xl tracking-tight">thoughtLoom</span>
        </button>

        {/* Navigation Links */}
        <nav className="flex items-center gap-7 text-sm">
          <button
            onClick={() => handleTabClick('capture')}
            className={`pb-1 transition ${
              activeTab === 'capture'
                ? 'text-[#242529] font-medium border-b-2 border-[#383B53]'
                : 'text-[#71717A] hover:text-[#242529]'
            }`}
          >
            Capture
          </button>
          <button
            onClick={() => handleTabClick('thoughts')}
            className={`pb-1 transition ${
              activeTab === 'thoughts'
                ? 'text-[#242529] font-medium border-b-2 border-[#383B53]'
                : 'text-[#71717A] hover:text-[#242529]'
            }`}
          >
            My thoughts
          </button>
          <button
            onClick={() => handleTabClick('buckets')}
            className={`pb-1 transition ${
              activeTab === 'buckets'
                ? 'text-[#242529] font-medium border-b-2 border-[#383B53]'
                : 'text-[#71717A] hover:text-[#242529]'
            }`}
          >
            My buckets
          </button>
        </nav>

        {/* Right User Icons */}
        <div className="flex items-center gap-2.5">
          <div className="w-7 h-7 rounded-full border border-[#D8D5CE] flex items-center justify-center text-xs text-[#6B7280]">
            ?
          </div>
          <div className="w-7 h-7 rounded-full bg-[#383B53] text-white flex items-center justify-center text-xs font-medium">
            A
          </div>
        </div>
      </div>
    </header>
  );
}