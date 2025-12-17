
import React, { useState, useCallback, useMemo } from 'react';
import { segmentVideo } from './services/geminiService';
import { SentenceSegment, AppState } from './types';
import VideoPlayer from './components/VideoPlayer';
import SentenceList from './components/SentenceList';

const App: React.FC = () => {
  const [state, setState] = useState<AppState>({
    videoFile: null,
    videoUrl: null,
    segments: [],
    currentIndex: -1,
    isProcessing: false,
    error: null,
  });

  const handleFileUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    const url = URL.createObjectURL(file);
    setState(prev => ({ 
      ...prev, 
      videoFile: file, 
      videoUrl: url, 
      isProcessing: true, 
      error: null,
      segments: [],
      currentIndex: -1
    }));

    try {
      const segments = await segmentVideo(file);
      setState(prev => ({ ...prev, segments, isProcessing: false }));
    } catch (err: any) {
      console.error(err);
      setState(prev => ({ ...prev, error: "Failed to segment video. Please try a shorter or different clip.", isProcessing: false }));
    }
  };

  const currentSegment = useMemo(() => {
    return state.currentIndex >= 0 ? state.segments[state.currentIndex] : null;
  }, [state.currentIndex, state.segments]);

  const handleNext = () => {
    if (state.currentIndex < state.segments.length - 1) {
      setState(prev => ({ ...prev, currentIndex: prev.currentIndex + 1 }));
    }
  };

  const handlePrev = () => {
    if (state.currentIndex > 0) {
      setState(prev => ({ ...prev, currentIndex: prev.currentIndex - 1 }));
    }
  };

  const handleReplay = () => {
    // Toggling index briefly or just forcing a refresh if we had a more complex player,
    // but here we just re-trigger the currentIndex effect by resetting and setting.
    const current = state.currentIndex;
    setState(prev => ({ ...prev, currentIndex: -1 }));
    setTimeout(() => setState(prev => ({ ...prev, currentIndex: current })), 10);
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900">
      {/* Header */}
      <header className="h-16 flex items-center justify-between px-8 bg-white border-b border-slate-200 shrink-0 sticky top-0 z-50">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 bg-indigo-600 rounded-lg flex items-center justify-center">
            <svg className="w-5 h-5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14.752 11.168l-3.197-2.132A1 1 0 0010 9.87v4.263a1 1 0 001.555.832l3.197-2.132a1 1 0 000-1.664z" />
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          </div>
          <h1 className="text-xl font-bold tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-indigo-600 to-indigo-400">
            English Looper
          </h1>
        </div>
        <div className="flex items-center gap-4">
          <label className="flex items-center gap-2 px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-medium rounded-lg cursor-pointer transition-colors shadow-md">
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12" />
            </svg>
            Upload Video
            <input type="file" accept="video/*" className="hidden" onChange={handleFileUpload} />
          </label>
        </div>
      </header>

      {/* Main content */}
      <main className="flex-1 flex overflow-hidden p-6 gap-6 h-[calc(100vh-4rem)]">
        {/* Left: Video & Controls */}
        <div className="flex-1 flex flex-col gap-6">
          {!state.videoUrl ? (
            <div className="flex-1 flex flex-col items-center justify-center border-2 border-dashed border-slate-300 rounded-3xl bg-white p-12 text-center">
              <div className="w-20 h-20 bg-indigo-50 rounded-full flex items-center justify-center mb-6">
                <svg className="w-10 h-10 text-indigo-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z" />
                </svg>
              </div>
              <h2 className="text-2xl font-bold text-slate-800 mb-2">Shadow with Precision</h2>
              <p className="text-slate-500 max-w-sm mb-8">
                Upload a video to automatically segment it into sentences. Replay specific phrases until you master them.
              </p>
              <label className="px-8 py-3 bg-white border border-indigo-200 text-indigo-600 hover:bg-indigo-50 text-base font-semibold rounded-xl cursor-pointer transition-all shadow-sm">
                Get Started
                <input type="file" accept="video/*" className="hidden" onChange={handleFileUpload} />
              </label>
            </div>
          ) : (
            <>
              <VideoPlayer 
                url={state.videoUrl} 
                currentSegment={currentSegment} 
              />

              {/* Controls */}
              <div className="bg-white p-6 rounded-2xl shadow-lg border border-slate-200 flex flex-col items-center gap-6">
                <div className="flex items-center gap-4">
                  <button 
                    onClick={handlePrev}
                    disabled={state.currentIndex <= 0}
                    className="p-3 bg-slate-100 hover:bg-slate-200 disabled:opacity-30 disabled:cursor-not-allowed rounded-full text-slate-700 transition-colors"
                    title="Previous Sentence"
                  >
                    <svg className="w-8 h-8" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12.066 11.2a1 1 0 000 1.6l5.334 4A1 1 0 0019 16V8a1 1 0 00-1.6-.8l-5.334 4zM4.066 11.2a1 1 0 000 1.6l5.334 4A1 1 0 0011 16V8a1 1 0 00-1.6-.8l-5.334 4z" />
                    </svg>
                  </button>

                  <button 
                    onClick={handleReplay}
                    disabled={state.currentIndex === -1}
                    className="px-8 py-4 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed text-white font-bold rounded-2xl shadow-lg shadow-indigo-200 transition-all transform hover:scale-105 flex items-center gap-3"
                  >
                    <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                    </svg>
                    Replay Sentence
                  </button>

                  <button 
                    onClick={handleNext}
                    disabled={state.currentIndex >= state.segments.length - 1}
                    className="p-3 bg-slate-100 hover:bg-slate-200 disabled:opacity-30 disabled:cursor-not-allowed rounded-full text-slate-700 transition-colors"
                    title="Next Sentence"
                  >
                    <svg className="w-8 h-8" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11.934 12.8a1 1 0 000-1.6l-5.334-4A1 1 0 005 8v8a1 1 0 001.6.8l5.334-4zM19.934 12.8a1 1 0 000-1.6l-5.334-4A1 1 0 0013 8v8a1 1 0 001.6.8l5.334-4z" />
                    </svg>
                  </button>
                </div>
                
                {currentSegment && (
                  <div className="w-full text-center px-12 py-4 bg-indigo-50/50 rounded-xl border border-indigo-100">
                    <p className="text-xl text-indigo-900 font-medium italic leading-relaxed">
                      "{currentSegment.text}"
                    </p>
                  </div>
                )}
              </div>
            </>
          )}
        </div>

        {/* Right: Sentence List */}
        <div className="w-80 lg:w-96 flex shrink-0">
          {state.isProcessing ? (
            <div className="flex-1 flex flex-col items-center justify-center bg-white rounded-xl shadow-lg border border-slate-200 p-8">
              <div className="w-12 h-12 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin mb-4"></div>
              <h3 className="text-lg font-bold text-slate-800">Analyzing Content</h3>
              <p className="text-sm text-slate-500 text-center mt-2">
                Gemini AI is identifying precise sentence timestamps for your video...
              </p>
            </div>
          ) : state.error ? (
             <div className="flex-1 flex flex-col items-center justify-center bg-white rounded-xl shadow-lg border border-red-200 p-8">
              <div className="w-12 h-12 bg-red-100 text-red-600 rounded-full flex items-center justify-center mb-4">
                <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                </svg>
              </div>
              <h3 className="text-lg font-bold text-slate-800 text-center">Segmentation Failed</h3>
              <p className="text-sm text-slate-500 text-center mt-2">{state.error}</p>
              <button 
                onClick={() => handleFileUpload({ target: { files: [state.videoFile] } } as any)}
                className="mt-6 text-sm text-indigo-600 font-semibold hover:underline"
              >
                Try Again
              </button>
            </div>
          ) : state.segments.length > 0 ? (
            <SentenceList 
              segments={state.segments} 
              currentIndex={state.currentIndex} 
              onSelect={(index) => setState(prev => ({ ...prev, currentIndex: index }))}
            />
          ) : (
            <div className="flex-1 flex flex-col items-center justify-center bg-white rounded-xl shadow-lg border border-slate-200 p-8 text-center">
              <p className="text-slate-400 text-sm">Upload a video to see sentences here.</p>
            </div>
          )}
        </div>
      </main>

      {/* Keyboard shortcuts tip */}
      <footer className="h-10 bg-slate-100 border-t border-slate-200 flex items-center px-8 text-[10px] text-slate-400 gap-4 uppercase tracking-widest font-semibold shrink-0">
        <span>Powered by Gemini 3 Flash</span>
        <span className="ml-auto flex items-center gap-2">
          Tip: Click sentences to jump directly
        </span>
      </footer>
    </div>
  );
};

export default App;
