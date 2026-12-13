import React from 'react';

export default function Footer() {
  return (
    <footer className="w-full max-w-5xl mx-auto px-6 py-8 mt-auto flex flex-col sm:flex-row items-center justify-between text-xs text-[#71717A] gap-4">
      <p className="italic font-serif-display text-sm text-[#52525B]">
        Less holding on. More letting out.
      </p>
      <div className="flex items-center gap-5">
        <a href="#privacy" onClick={(e) => e.preventDefault()} className="hover:text-[#242529]">
          Privacy
        </a>
        <a href="#feedback" onClick={(e) => e.preventDefault()} className="hover:text-[#242529]">
          Share feedback ↗
        </a>
      </div>
    </footer>
  );
}