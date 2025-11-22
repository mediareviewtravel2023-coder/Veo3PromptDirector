import React, { useState, useCallback, useRef } from 'react';
import { Header } from './components/Header';
import { Footer } from './components/Footer';
import { Sidebar } from './components/Sidebar';
import { MainContent } from './components/MainContent';
import { Scene, RewriteAction, CharacterProfile, FormInputs } from './types';
import { generateCinematicPrompts, rewriteScene, generateNextScene } from './services/geminiService';

const App: React.FC = () => {
  const [scenes, setScenes] = useState<Scene[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [rewritingScene, setRewritingScene] = useState<number | null>(null);
  const [formInputs, setFormInputs] = useState<FormInputs | null>(null);
  const [isAddingScene, setIsAddingScene] = useState<boolean>(false);
  const generationCancelledRef = useRef(false);

  const handleGenerate = useCallback(async (
    description: string,
    duration: string,
    autoSplit: boolean,
    country: string,
    languages: string,
    videoStyle: string,
    noSinging: boolean,
    characterProfiles: CharacterProfile[],
    accent: string,
    fullDialogue: boolean,
    noDialogue: boolean,
    sceneCount: string,
  ) => {
    generationCancelledRef.current = false;
    setIsLoading(true);
    setError(null);
    setScenes([]);
    const currentInputs = { description, duration, autoSplit, country, languages, videoStyle, noSinging, characterProfiles, accent, fullDialogue, noDialogue, sceneCount };
    setFormInputs(currentInputs);
    try {
      const generatedScenes = await generateCinematicPrompts(currentInputs);
      if (!generationCancelledRef.current) {
        setScenes(generatedScenes);
      }
    } catch (e: any) {
      if (!generationCancelledRef.current) {
        setError(`Failed to generate prompts: ${e.message}`);
        console.error(e);
      }
    } finally {
      setIsLoading(false);
    }
  }, []);
  
  const handleCancelGeneration = useCallback(() => {
    generationCancelledRef.current = true;
    setIsLoading(false);
    setError("Quá trình tạo đã được dừng lại.");
    setScenes([]);
  }, []);

  const handleRewrite = useCallback(async (sceneToRewrite: Scene, action: RewriteAction) => {
    if (!formInputs) {
        setError("Cannot rewrite scene without the original video description context.");
        return;
    }
    setRewritingScene(sceneToRewrite.sceneNumber);
    setError(null);
    try {
      const newScene = await rewriteScene(sceneToRewrite, action, formInputs, scenes);
      setScenes(prevScenes => prevScenes.map(s => s.sceneNumber === newScene.sceneNumber ? newScene : s));
    } catch (e: any) {
      setError(`Failed to rewrite scene ${sceneToRewrite.sceneNumber}: ${e.message}`);
      console.error(e);
    } finally {
      setRewritingScene(null);
    }
  }, [formInputs, scenes]);

  const handleGenerateNextScene = useCallback(async (prompt: string) => {
    if (!formInputs || scenes.length === 0) {
        setError("Không thể tạo cảnh tiếp theo khi chưa có bối cảnh ban đầu.");
        return;
    }
    setIsAddingScene(true);
    setError(null);
    try {
        const newScene = await generateNextScene(prompt, scenes, formInputs);
        setScenes(prevScenes => [...prevScenes, newScene]);
    } catch (e: any) {
        setError(`Không thể tạo cảnh tiếp theo: ${e.message}`);
        console.error(e);
    } finally {
        setIsAddingScene(false);
    }
  }, [formInputs, scenes]);

  const handleUpdateScene = useCallback((updatedScene: Scene) => {
    setScenes(prevScenes => prevScenes.map(s => s.sceneNumber === updatedScene.sceneNumber ? updatedScene : s));
  }, []);

  return (
    <div className="min-h-screen flex flex-col bg-[#0d0d0d] text-[#b9f2ff]">
      <Header />
      <main className="flex-grow flex flex-col md:flex-row container mx-auto px-4 py-8 gap-8">
        <Sidebar onGenerate={handleGenerate} isLoading={isLoading || isAddingScene} />
        <MainContent
          scenes={scenes}
          isLoading={isLoading}
          error={error}
          onRewriteScene={handleRewrite}
          rewritingScene={rewritingScene}
          onGenerateNextScene={handleGenerateNextScene}
          isAddingScene={isAddingScene}
          onUpdateScene={handleUpdateScene}
          onCancelGeneration={handleCancelGeneration}
        />
      </main>
      <Footer />
    </div>
  );
};

export default App;
