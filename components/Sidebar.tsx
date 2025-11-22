import React, { useState, useEffect } from 'react';
import { suggestStoryDetails } from '../services/geminiService';
import { MagicIcon } from './icons/MagicIcon';
import { CharacterManager } from './CharacterManager';
import { CharacterProfile, FormInputs, HistoryItem } from '../types';
import { HistoryPanel } from './HistoryPanel';


interface SidebarProps {
  onGenerate: (description: string, duration: string, autoSplit: boolean, country: string, languages: string, videoStyle: string, noSinging: boolean, characterProfiles: CharacterProfile[], accent: string, fullDialogue: boolean, noDialogue: boolean, sceneCount: string) => void;
  isLoading: boolean;
}

const countries = [
  "Mặc định", "Việt Nam", "Mỹ", "Nhật Bản", "Hàn Quốc", "Trung Quốc", "Anh", "Pháp", "Đức", "Ấn Độ", "Thái Lan", "Úc"
];

const languagesList = [
  "Tiếng Việt", "Tiếng Anh", "Tiếng Nhật", "Tiếng Hàn", "Tiếng Quan Thoại", "Tiếng Pháp", "Tiếng Đức", "Tiếng Tây Ban Nha", "Tiếng Hindi", "Tiếng Thái", "Mặc định", "Không có hội thoại"
];

const accents = ["Mặc định", "Giọng miền Bắc", "Giọng miền Trung", "Giọng miền Nam"];

const suggestionLanguages = ["English", "Vietnamese", "Japanese", "French", "Spanish", "German"];

const videoStyles = [
  "Điện ảnh (Cinematic)",
  "Hoạt hình 3D (3D Animation)",
  "Hoạt hình Anime/Studio Ghibli",
  "Phong cách Tài liệu (Documentary Style)",
  "Khoa học viễn tưởng (Sci-Fi)",
  "Kinh dị/Giật gân (Horror/Thriller)",
  "Siêu thực/Mơ màng (Surreal/Dreamy)",
  "Hài hước (Comedy)",
  "Lãng mạn (Romantic)",
  "Hành động (Action)",
  "Phong cách Wes Anderson",
  "Video Ca nhạc (Music Video Aesthetic)",
  "Video Du lịch/Vlog (Travel Vlog Style)",
  "Video Phong cách sống (Lifestyle)",
  "Neo-Noir",
  "Cổ điển/Hoài cổ (Vintage/Retro)",
  "Tua nhanh thời gian (Time-lapse)",
  "Chuyển động chậm (Slow-motion)",
  "Video Tối giản (Minimalist)",
  "Video Siêu thực (Hyperrealistic)",
  "ASMR (Autonomous Sensory Meridian Response)"
];

type ControlMode = 'duration' | 'scenes';

export const Sidebar: React.FC<SidebarProps> = ({ onGenerate, isLoading }) => {
  const [description, setDescription] = useState<string>('');
  const [country, setCountry] = useState<string>('Việt Nam');
  const [languages, setLanguages] = useState<string>('Tiếng Việt');
  const [videoStyle, setVideoStyle] = useState<string>(videoStyles[0]);
  const [autoSplit, setAutoSplit] = useState<boolean>(true);
  const [noSinging, setNoSinging] = useState<boolean>(false);
  const [isSuggesting, setIsSuggesting] = useState<boolean>(false);
  const [suggestionLanguage, setSuggestionLanguage] = useState<string>('Vietnamese');
  const [suggestionDuration, setSuggestionDuration] = useState<string>('');
  const [suggestionIncludesDialogue, setSuggestionIncludesDialogue] = useState<boolean>(true);
  const [characterProfiles, setCharacterProfiles] = useState<CharacterProfile[]>([]);
  const [accent, setAccent] = useState<string>(accents[0]);
  const [fullDialogue, setFullDialogue] = useState<boolean>(false);
  const [noDialogue, setNoDialogue] = useState<boolean>(false);
  const [durationInMinutes, setDurationInMinutes] = useState<string>('1');
  const [sceneCount, setSceneCount] = useState<string>('');
  const [controlMode, setControlMode] = useState<ControlMode>('duration');
  const [history, setHistory] = useState<HistoryItem[]>([]);

  useEffect(() => {
    try {
      const storedHistory = localStorage.getItem('veoDirectorHistory');
      if (storedHistory) {
        setHistory(JSON.parse(storedHistory));
      }
    } catch (error) {
      console.error("Failed to parse history from localStorage", error);
      setHistory([]);
    }
  }, []);

  const handleModeChange = (mode: ControlMode) => {
    setControlMode(mode);
    if (mode === 'duration') {
        setSceneCount(''); 
    } else {
        setDurationInMinutes('');
    }
  };
  
  const handleFullDialogueChange = (checked: boolean) => {
    setFullDialogue(checked);
    if (checked) {
        setNoDialogue(false);
    }
  };

  const handleNoDialogueChange = (checked: boolean) => {
    setNoDialogue(checked);
    if (checked) {
        setFullDialogue(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    let finalDuration = '';
    let finalSceneCount = sceneCount; // Get from state for 'scenes' mode
    const minutes = parseFloat(durationInMinutes);

    if (controlMode === 'duration' && !isNaN(minutes) && minutes > 0) {
      finalDuration = `${durationInMinutes} phút`;
      // ALWAYS calculate scene count if duration is provided to enforce it
      finalSceneCount = Math.round(minutes * 7.5).toString();
    }

    if (description.trim()) {
      const currentInputs: FormInputs = { description, duration: finalDuration, autoSplit, country, languages, videoStyle, noSinging, characterProfiles, accent, fullDialogue, noDialogue, sceneCount: finalSceneCount };

      const newHistoryItem: HistoryItem = {
        id: Date.now().toString(),
        timestamp: Date.now(),
        description: description,
        inputs: currentInputs
      };

      if (history.length === 0 || history[0].description !== description) {
        const updatedHistory = [newHistoryItem, ...history].slice(0, 20); // Limit to 20 items
        setHistory(updatedHistory);
        localStorage.setItem('veoDirectorHistory', JSON.stringify(updatedHistory));
      }

      onGenerate(description, finalDuration, autoSplit, country, languages, videoStyle, noSinging, characterProfiles, accent, fullDialogue, noDialogue, finalSceneCount);
    }
  };

  const handleSuggestStory = async () => {
    if (!description.trim() || isSuggesting) return;
    setIsSuggesting(true);
    try {
        const suggestedStory = await suggestStoryDetails(description, suggestionLanguage, suggestionDuration, suggestionIncludesDialogue);
        setDescription(suggestedStory);
    } catch (error) {
        console.error("Failed to get story suggestion:", error);
        alert("Xin lỗi, AI không thể đưa ra gợi ý ngay bây giờ. Vui lòng thử lại.");
    } finally {
        setIsSuggesting(false);
    }
  };

  const handleLoadHistory = (inputs: FormInputs) => {
    setDescription(inputs.description || '');
    
    const durationMatch = inputs.duration.match(/([\d.]+)\s*phút/);
    if (durationMatch && durationMatch[1]) {
        setControlMode('duration');
        setDurationInMinutes(durationMatch[1]);
        setSceneCount('');
    } else if (inputs.sceneCount) {
        setControlMode('scenes');
        setSceneCount(inputs.sceneCount);
        setDurationInMinutes('');
    } else {
        setControlMode('duration');
        setDurationInMinutes('1');
        setSceneCount('');
    }
    
    setAutoSplit(inputs.autoSplit ?? true);
    setCountry(inputs.country || 'Việt Nam');
    setLanguages(inputs.languages || 'Tiếng Việt');
    setVideoStyle(inputs.videoStyle || videoStyles[0]);
    setNoSinging(inputs.noSinging ?? false);
    setCharacterProfiles(inputs.characterProfiles || []);
    setAccent(inputs.accent || accents[0]);
    setFullDialogue(inputs.fullDialogue ?? false);
    setNoDialogue(inputs.noDialogue ?? false);
  };

  const handleClearHistory = () => {
    if(window.confirm("Bạn có chắc chắn muốn xóa toàn bộ lịch sử không?")) {
        setHistory([]);
        localStorage.removeItem('veoDirectorHistory');
    }
  };


  return (
    <aside className="w-full md:w-1/3 lg:w-1/4 flex-shrink-0">
      <div className="sticky top-24 bg-[#1a1a40]/20 border border-[#b9f2ff]/10 rounded-lg p-6 backdrop-blur-md">
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <h2 className="text-2xl font-anton uppercase tracking-wide mb-2">Tổng Quan Video</h2>
            <p className="text-sm text-[#b9f2ff]/70 mb-4">
              Mô tả câu chuyện tổng thể hoặc nhập một ý tưởng ngắn gọn và để AI trợ giúp.
            </p>
            <div className="space-y-3 mb-4 p-4 border border-[#b9f2ff]/10 rounded-lg bg-[#0d0d0d]/30">
                <div>
                    <label htmlFor="suggestionLang" className="block text-sm font-anton uppercase tracking-wider text-[#b9f2ff]/80 mb-1">Ngôn ngữ Gợi ý</label>
                    <select
                        id="suggestionLang"
                        value={suggestionLanguage}
                        onChange={(e) => setSuggestionLanguage(e.target.value)}
                        className="w-full bg-[#0d0d0d] border border-[#b9f2ff]/20 rounded-md p-2 text-sm"
                        disabled={isLoading || isSuggesting}
                    >
                        {suggestionLanguages.map(lang => <option key={lang} value={lang}>{lang}</option>)}
                    </select>
                </div>
                 <div>
                    <label htmlFor="suggestionDuration" className="block text-sm font-anton uppercase tracking-wider text-[#b9f2ff]/80 mb-1">Thời lượng mong muốn (cho gợi ý)</label>
                    <input
                        type="text"
                        id="suggestionDuration"
                        value={suggestionDuration}
                        onChange={(e) => setSuggestionDuration(e.target.value)}
                        placeholder="VD: 1 phút"
                        className="w-full bg-[#0d0d0d] border border-[#b9f2ff]/20 rounded-md p-2 text-sm"
                        disabled={isLoading || isSuggesting}
                    />
                 </div>
                 <label className="flex items-center space-x-3 cursor-pointer pt-1">
                    <input 
                        type="checkbox" 
                        checked={suggestionIncludesDialogue}
                        onChange={(e) => setSuggestionIncludesDialogue(e.target.checked)}
                        className="w-4 h-4 bg-[#0d0d0d] border-[#b9f2ff]/30 rounded text-[#b9f2ff] focus:ring-[#b9f2ff]/50"
                        disabled={isLoading || isSuggesting}
                    />
                    <span className="text-sm">Bao gồm Hội thoại trong Gợi ý</span>
                </label>
                <button
                    type="button"
                    onClick={handleSuggestStory}
                    disabled={isLoading || isSuggesting || !description.trim()}
                    className="w-full text-sm bg-[#1a1a40] border border-[#b9f2ff]/20 rounded-md p-2 hover:bg-[#b9f2ff]/10 disabled:opacity-50 disabled:cursor-not-allowed transition-colors duration-300 flex items-center justify-center space-x-2"
                >
                    {isSuggesting ? (
                        <>
                            <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-[#b9f2ff]"></div>
                            <span>Đang viết...</span>
                        </>
                    ) : (
                        <>
                            <MagicIcon className="w-4 h-4" />
                            <span>Gợi ý câu chuyện chi tiết</span>
                        </>
                    )}
                </button>
            </div>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="VD: Một bộ phim ngắn khoa học viễn tưởng-noir lấy bối cảnh Sài Gòn trong tương lai gần, theo chân một thám tử truy đuổi kẻ trộm ký ức..."
              className="w-full h-40 min-h-[160px] bg-[#0d0d0d] border border-[#b9f2ff]/20 rounded-md p-3 text-sm focus:ring-2 focus:ring-[#b9f2ff] focus:border-[#b9f2ff] transition-colors duration-300 resize-y"
              disabled={isLoading || isSuggesting}
            />
          </div>
          
          <CharacterManager 
            profiles={characterProfiles} 
            onProfilesChange={setCharacterProfiles}
            disabled={isLoading || isSuggesting}
          />

          <div>
            <label htmlFor="videoStyle" className="block text-base font-anton uppercase tracking-wider text-[#b9f2ff]/80 mb-2">Phong cách Video</label>
            <select
              id="videoStyle"
              value={videoStyle}
              onChange={(e) => setVideoStyle(e.target.value)}
              className="w-full bg-[#0d0d0d] border border-[#b9f2ff]/20 rounded-md p-3 text-sm focus:ring-2 focus:ring-[#b9f2ff] focus:border-[#b9f2ff] transition-colors duration-300"
              disabled={isLoading}
            >
              {videoStyles.map(style => <option key={style} value={style}>{style}</option>)}
            </select>
          </div>

          <div>
             <label className="block text-base font-anton uppercase tracking-wider text-[#b9f2ff]/80 mb-2">Kiểm soát độ dài</label>
             <div className="flex bg-[#0d0d0d] border border-[#b9f2ff]/20 rounded-lg p-1 mb-3">
                <button
                    type="button"
                    onClick={() => handleModeChange('duration')}
                    disabled={isLoading}
                    className={`w-1/2 rounded-md py-2 text-sm font-semibold transition-colors duration-300 ${controlMode === 'duration' ? 'bg-[#b9f2ff] text-[#0d0d0d]' : 'text-[#b9f2ff]/70 hover:bg-[#b9f2ff]/10'}`}
                >
                    Theo Thời Lượng
                </button>
                <button
                    type="button"
                    onClick={() => handleModeChange('scenes')}
                    disabled={isLoading}
                    className={`w-1/2 rounded-md py-2 text-sm font-semibold transition-colors duration-300 ${controlMode === 'scenes' ? 'bg-[#b9f2ff] text-[#0d0d0d]' : 'text-[#b9f2ff]/70 hover:bg-[#b9f2ff]/10'}`}
                >
                    Theo Số Cảnh
                </button>
            </div>

            {controlMode === 'duration' ? (
                 <div>
                    <label htmlFor="duration" className="block text-sm font-medium text-[#b9f2ff]/80 mb-1 sr-only">Thời lượng mong muốn (phút)</label>
                    <div className="relative">
                        <input
                            type="number"
                            id="duration"
                            value={durationInMinutes}
                            onChange={(e) => setDurationInMinutes(e.target.value)}
                            placeholder="VD: 1.5"
                            min="0.1"
                            step="0.1"
                            className="w-full bg-[#0d0d0d] border border-[#b9f2ff]/20 rounded-md p-3 text-sm focus:ring-2 focus:ring-[#b9f2ff] focus:border-[#b9f2ff] transition-colors duration-300"
                            disabled={isLoading}
                        />
                        {(() => {
                            const minutes = parseFloat(durationInMinutes);
                            if (!isNaN(minutes) && minutes > 0) {
                                const estimatedSceneCount = Math.round(minutes * 7.5);
                                return (
                                     <span className="absolute right-3 top-1/2 -translate-y-1/2 text-sm text-[#b9f2ff]/60">
                                       (~{estimatedSceneCount} cảnh)
                                     </span>
                                );
                            }
                            return null;
                        })()}
                    </div>
                     <p className="text-xs text-[#b9f2ff]/60 mt-1 px-1">Nhập thời lượng video mong muốn bằng phút.</p>
                  </div>
            ) : (
                 <div>
                    <label htmlFor="sceneCount" className="block text-sm font-medium text-[#b9f2ff]/80 mb-1 sr-only">Số cảnh</label>
                    <input
                      type="number"
                      id="sceneCount"
                      value={sceneCount}
                      onChange={(e) => setSceneCount(e.target.value)}
                      placeholder="VD: 12"
                      min="1"
                      step="1"
                      className="w-full bg-[#0d0d0d] border border-[#b9f2ff]/20 rounded-md p-3 text-sm focus:ring-2 focus:ring-[#b9f2ff] focus:border-[#b9f2ff] transition-colors duration-300"
                      disabled={isLoading}
                    />
                     <p className="text-xs text-[#b9f2ff]/60 mt-1 px-1">Nhập chính xác số cảnh bạn muốn AI tạo ra. Mỗi cảnh dài khoảng 8 giây.</p>
                  </div>
            )}
          </div>

          <div>
            <label htmlFor="country" className="block text-base font-anton uppercase tracking-wider text-[#b9f2ff]/80 mb-2">Nội dung cho quốc gia</label>
            <select
              id="country"
              value={country}
              onChange={(e) => setCountry(e.target.value)}
              className="w-full bg-[#0d0d0d] border border-[#b9f2ff]/20 rounded-md p-3 text-sm focus:ring-2 focus:ring-[#b9f2ff] focus:border-[#b9f2ff] transition-colors duration-300"
              disabled={isLoading}
            >
              {countries.map(c => <option key={c} value={c}>{c}</option>)}
            </select>
          </div>

           <div>
            <label htmlFor="languages" className="block text-base font-anton uppercase tracking-wider text-[#b9f2ff]/80 mb-2">Ngôn ngữ nhân vật</label>
            <select
              id="languages"
              value={languages}
              onChange={(e) => setLanguages(e.target.value)}
              className="w-full bg-[#0d0d0d] border border-[#b9f2ff]/20 rounded-md p-3 text-sm focus:ring-2 focus:ring-[#b9f2ff] focus:border-[#b9f2ff] transition-colors duration-300"
              disabled={isLoading}
            >
              {languagesList.map(lang => <option key={lang} value={lang}>{lang}</option>)}
            </select>
          </div>

          <div>
            <label htmlFor="accent" className="block text-base font-anton uppercase tracking-wider text-[#b9f2ff]/80 mb-2">Giọng điệu nhân vật</label>
            <select
              id="accent"
              value={accent}
              onChange={(e) => setAccent(e.target.value)}
              className="w-full bg-[#0d0d0d] border border-[#b9f2ff]/20 rounded-md p-3 text-sm focus:ring-2 focus:ring-[#b9f2ff] focus:border-[#b9f2ff] transition-colors duration-300"
              disabled={isLoading}
            >
              {accents.map(acc => <option key={acc} value={acc}>{acc}</option>)}
            </select>
          </div>
          
          <div className="pt-2 space-y-4">
            <label className="flex items-center space-x-3 cursor-pointer">
              <input 
                type="checkbox" 
                checked={autoSplit}
                onChange={(e) => setAutoSplit(e.target.checked)}
                className="w-5 h-5 bg-[#0d0d0d] border-[#b9f2ff]/30 rounded text-[#b9f2ff] focus:ring-[#b9f2ff]/50"
                disabled={isLoading}
              />
              <span className="text-sm">Tự động chia cảnh</span>
            </label>
            <label className="flex items-center space-x-3 cursor-pointer">
              <input 
                type="checkbox" 
                checked={noSinging}
                onChange={(e) => setNoSinging(e.target.checked)}
                className="w-5 h-5 bg-[#0d0d0d] border-[#b9f2ff]/30 rounded text-[#b9f2ff] focus:ring-[#b9f2ff]/50"
                disabled={isLoading}
              />
              <span className="text-sm">Thực thi không hát</span>
            </label>
            <label className="flex items-start space-x-3 cursor-pointer">
              <input 
                type="checkbox" 
                checked={fullDialogue}
                onChange={(e) => handleFullDialogueChange(e.target.checked)}
                className="w-5 h-5 bg-[#0d0d0d] border-[#b9f2ff]/30 rounded text-[#b9f2ff] focus:ring-[#b9f2ff]/50 mt-1 flex-shrink-0"
                disabled={isLoading}
              />
              <div>
                <span className="text-sm">Full lời thoại</span>
                <p className="text-xs text-[#b9f2ff]/60">Tối ưu prompt để có nhiều hội thoại hơn trong các cảnh.</p>
              </div>
            </label>
             <label className="flex items-start space-x-3 cursor-pointer">
              <input 
                type="checkbox" 
                checked={noDialogue}
                onChange={(e) => handleNoDialogueChange(e.target.checked)}
                className="w-5 h-5 bg-[#0d0d0d] border-[#b9f2ff]/30 rounded text-[#b9f2ff] focus:ring-[#b9f2ff]/50 mt-1 flex-shrink-0"
                disabled={isLoading}
              />
              <div>
                <span className="text-sm">Không Lời Thoại</span>
                <p className="text-xs text-[#b9f2ff]/60">Tối ưu prompt để không có lời thoại, chỉ có âm thanh môi trường.</p>
              </div>
            </label>
          </div>

          <button
            type="submit"
            disabled={isLoading || !description.trim()}
            className="w-full !mt-6 bg-[#b9f2ff] text-[#0d0d0d] font-bold py-3 px-4 rounded-lg hover:bg-white disabled:bg-[#b9f2ff]/30 disabled:cursor-not-allowed transition-all duration-300 transform hover:scale-105"
          >
            {isLoading ? 'Đang đạo diễn...' : 'Tạo Gợi Ý'}
          </button>
        </form>
        <HistoryPanel
          history={history}
          onLoad={handleLoadHistory}
          onClear={handleClearHistory}
          disabled={isLoading}
        />
      </div>
    </aside>
  );
};
