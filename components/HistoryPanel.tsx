import React, { useState } from 'react';
import { HistoryItem, FormInputs } from '../types';
import { HistoryIcon } from './icons/HistoryIcon';
import { ChevronDownIcon } from './icons/ChevronDownIcon';
import { ChevronUpIcon } from './icons/ChevronUpIcon';
import { TrashIcon } from './icons/TrashIcon';

interface HistoryPanelProps {
  history: HistoryItem[];
  onLoad: (inputs: FormInputs) => void;
  onClear: () => void;
  disabled: boolean;
}

const timeAgo = (timestamp: number): string => {
  const now = new Date();
  const seconds = Math.floor((now.getTime() - timestamp) / 1000);
  let interval = seconds / 31536000;
  if (interval > 1) return Math.floor(interval) + " năm trước";
  interval = seconds / 2592000;
  if (interval > 1) return Math.floor(interval) + " tháng trước";
  interval = seconds / 86400;
  if (interval > 1) return Math.floor(interval) + " ngày trước";
  interval = seconds / 3600;
  if (interval > 1) return Math.floor(interval) + " giờ trước";
  interval = seconds / 60;
  if (interval > 1) return Math.floor(interval) + " phút trước";
  return "Vừa xong";
};

export const HistoryPanel: React.FC<HistoryPanelProps> = ({ history, onLoad, onClear, disabled }) => {
  const [isCollapsed, setIsCollapsed] = useState(true);

  if (history.length === 0) {
    return null; // Don't render anything if there's no history
  }

  return (
    <div className="!mt-6 pt-4 border-t border-[#b9f2ff]/10">
      <div className="flex justify-between items-center">
        <button
          onClick={() => setIsCollapsed(!isCollapsed)}
          className="flex items-center space-x-2 text-base font-anton uppercase tracking-wider text-[#b9f2ff]/80 hover:text-[#b9f2ff] transition-colors w-full"
        >
          <HistoryIcon className="w-5 h-5" />
          <span>Lịch sử đã làm</span>
          <div className="ml-auto">
            {isCollapsed ? <ChevronDownIcon className="w-5 h-5" /> : <ChevronUpIcon className="w-5 h-5" />}
          </div>
        </button>
      </div>

      <div className={`transition-all duration-500 ease-in-out grid overflow-hidden ${isCollapsed ? 'max-h-0 opacity-0' : 'max-h-[500px] opacity-100'}`}>
        <div className="pt-4 space-y-2">
          {history.map(item => (
            <button
              key={item.id}
              onClick={() => onLoad(item.inputs)}
              disabled={disabled}
              className="w-full text-left p-3 rounded-md bg-[#0d0d0d]/40 hover:bg-[#b9f2ff]/10 border border-transparent hover:border-[#b9f2ff]/20 transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <p className="text-sm text-white truncate font-medium">{item.description || 'Untitled Story'}</p>
              <p className="text-xs text-[#b9f2ff]/60">{timeAgo(item.timestamp)}</p>
            </button>
          ))}
           <button
                onClick={onClear}
                disabled={disabled}
                className="w-full !mt-3 text-sm text-red-400/80 hover:text-red-400 hover:bg-red-900/20 rounded-md p-2 disabled:opacity-50 disabled:cursor-not-allowed transition-colors duration-300 flex items-center justify-center space-x-2"
            >
                <TrashIcon className="w-4 h-4" />
                <span>Xóa Lịch sử</span>
            </button>
        </div>
      </div>
    </div>
  );
};
