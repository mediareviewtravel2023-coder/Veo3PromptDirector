import React from 'react';

export const Header: React.FC = () => {
  return (
    <header className="py-4 px-8 border-b border-[#1a1a40] bg-[#0d0d0d]/50 backdrop-blur-sm sticky top-0 z-10">
      <div className="container mx-auto flex justify-between items-center">
        <div className="text-3xl font-bold font-anton tracking-widest uppercase">
          VEO 3 <span className="text-white">Prompt Director</span>
        </div>
        <div className="hidden md:block text-sm font-light uppercase tracking-widest text-[#b9f2ff]/70">
          Viết Kịch Bản. Đạo Diễn AI.
        </div>
      </div>
    </header>
  );
};