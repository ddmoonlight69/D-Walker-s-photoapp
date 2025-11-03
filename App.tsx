// Make window.aistudio available for TypeScript
// FIX: Renamed AppAIStudio to AIStudio to resolve the TypeScript error regarding conflicting global declarations for `window.aistudio`.
interface AIStudio {
  hasSelectedApiKey: () => Promise<boolean>;
  openSelectKey: () => Promise<void>;
}

declare global {
  interface Window {
    aistudio: AIStudio;
  }
}

import React, { useState, useCallback, useEffect, useRef } from 'react';
import { generateVideoFromImage, enhancePrompt } from './services/geminiService';
import { fileToBase64, getImageDimensions, saveVideo, getLastVideo, clearVideo } from './utils/fileUtils';
import { ApiKeyPrompt } from './components/ApiKeySelector';
import { ImageUploader } from './components/ImageUploader';
import { PromptInput } from './components/PromptInput';
import { VideoPlayer } from './components/VideoPlayer';
import { Loader } from './components/Loader';
import { Header } from './components/Header';
import { MagicWandIcon, XCircleIcon, DownloadIcon } from './components/Icons';
import { DurationSelector } from './components/DurationSelector';

type AspectRatio = '1:1' | '16:9' | '9:16';

const App: React.FC = () => {
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imageBase64, setImageBase64] = useState<string | null>(null);
  const [prompt, setPrompt] = useState<string>('');
  const [generatedVideoUrl, setGeneratedVideoUrl] = useState<string | null>(null);
  const [videoBlob, setVideoBlob] = useState<Blob | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [isEnhancingPrompt, setIsEnhancingPrompt] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [hasApiKey, setHasApiKey] = useState<boolean>(false);
  const [isInitializing, setIsInitializing] = useState<boolean>(true);
  const [aspectRatio, setAspectRatio] = useState<AspectRatio>('1:1');
  const [progress, setProgress] = useState<number | null>(null);
  const [duration, setDuration] = useState<number>(3);

  const videoRef = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const initializeApp = async () => {
      try {
        // Check for API key first
        if (window.aistudio && await window.aistudio.hasSelectedApiKey()) {
          setHasApiKey(true);
        }

        // Then check for persisted video
        const lastVideoBlob = await getLastVideo();
        if (lastVideoBlob) {
          setVideoBlob(lastVideoBlob);
          setGeneratedVideoUrl(URL.createObjectURL(lastVideoBlob));
        }
      } catch (e) {
        console.error("Initialization error:", e);
        setError("There was an error initializing the app. Please refresh the page.");
      } finally {
        setIsInitializing(false);
      }
    };
    initializeApp();
  }, []);

  // Effect to clean up the object URL to prevent memory leaks
  useEffect(() => {
    return () => {
      if (generatedVideoUrl) {
        URL.revokeObjectURL(generatedVideoUrl);
      }
    };
  }, [generatedVideoUrl]);

  const handleImageChange = async (file: File | null) => {
    if (file) {
      setImageFile(file);
      setError(null);
      setGeneratedVideoUrl(null);
      setVideoBlob(null);
      try {
        const base64 = await fileToBase64(file);
        setImageBase64(base64);

        const { width, height } = await getImageDimensions(base64);
        if (width > height) {
          setAspectRatio('16:9');
        } else if (height > width) {
          setAspectRatio('9:16');
        } else {
          setAspectRatio('1:1');
        }

      } catch (err) {
        setError('Failed to read the image file.');
        setImageBase64(null);
        setImageFile(null);
      }
    }
  };
  
  const handleEnhancePrompt = async () => {
      if (!prompt) {
          setError("Please enter a prompt to enhance.");
          return;
      }
      setIsEnhancingPrompt(true);
      setError(null);
      try {
          const enhanced = await enhancePrompt(prompt);
          setPrompt(enhanced);
      } catch (err) {
          setError("Could not enhance prompt. Please try again.");
          console.error(err);
      } finally {
          setIsEnhancingPrompt(false);
      }
  };

  const handleGenerateClick = useCallback(async () => {
    if (!imageBase64 || !prompt) {
      setError('Please upload an image and provide a prompt.');
      return;
    }
    setIsLoading(true);
    setError(null);
    setGeneratedVideoUrl(null);
    setVideoBlob(null);
    setProgress(null);

    try {
      const { url, blob } = await generateVideoFromImage(
        prompt, 
        imageBase64, 
        aspectRatio, 
        duration,
        (p) => setProgress(p)
      );
      setGeneratedVideoUrl(url);
      setVideoBlob(blob);
      await saveVideo(blob); // Persist the video
    } catch (err: unknown) {
      let errorMessage = 'An unexpected error occurred.';
      if (err instanceof Error) {
        errorMessage = err.message;
        if (err.message.includes('Requested entity was not found')) {
            errorMessage = "API Key Error: The selected key is invalid or could not be found. Please select a valid API key and try again.";
            setHasApiKey(false);
        } else if (err.message.includes('API key not valid') || err.message.includes('permission denied')) {
            errorMessage = "API Key Error: The provided key is invalid or lacks permissions for the VEO model. Please check your key and ensure the 'Vertex AI API' is enabled in your Google Cloud project with billing active.";
            setHasApiKey(false);
        }
      }
      setError(errorMessage);
    } finally {
      setIsLoading(false);
      setProgress(null);
    }
  }, [imageBase64, prompt, aspectRatio, duration]);
  
  const resetState = async () => {
    setImageFile(null);
    setImageBase64(null);
    setPrompt('');
    setGeneratedVideoUrl(null);
    setVideoBlob(null);
    setError(null);
    setIsLoading(false);
    setAspectRatio('1:1');
    setProgress(null);
    setDuration(3);
    try {
      await clearVideo(); // Clear persisted video
    } catch(e) {
      console.error("Could not clear persisted video:", e);
    }
  };

  const handleDownloadClick = () => {
    if (!generatedVideoUrl) return;
    const a = document.createElement('a');
    a.href = generatedVideoUrl;
    a.download = 'animated-photo.mp4';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  };
  
  const handleSelectKey = async () => {
    try {
        await window.aistudio.openSelectKey();
        setHasApiKey(true);
    } catch (e) {
        console.error("Could not open API key selector:", e);
        setError("Could not open the API key selector. Please try again.");
    }
  };

  if (isInitializing) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-gray-900">
        <Loader progress={null} />
      </div>
    );
  }
  
  if (!hasApiKey) {
    return <ApiKeyPrompt onSelectKey={handleSelectKey} />;
  }
  
  const getAspectRatioClass = () => {
    switch (aspectRatio) {
      case '16:9':
        return 'aspect-video';
      case '9:16':
        return 'aspect-[9/16]';
      case '1:1':
      default:
        return 'aspect-square';
    }
  };

  return (
    <div className="min-h-screen bg-gray-900 text-gray-100 font-sans p-4 sm:p-6 lg:p-8">
      <div className="container mx-auto max-w-6xl">
        <Header />

        <main className="mt-8 bg-gray-800/50 rounded-2xl shadow-2xl shadow-purple-500/10 p-6 backdrop-blur-sm border border-gray-700">
          {error && (
             <div className="bg-red-900/50 border border-red-700 text-red-300 px-4 py-3 rounded-lg relative mb-6 flex items-start" role="alert">
                <XCircleIcon className="w-5 h-5 mr-2 mt-0.5" />
                <span className="block sm:inline">{error}</span>
            </div>
          )}

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            {/* Input Column */}
            <div className="flex flex-col space-y-6">
              <ImageUploader imageBase64={imageBase64} onImageChange={handleImageChange} disabled={isLoading} aspectRatio={aspectRatio}/>
              <PromptInput 
                prompt={prompt} 
                setPrompt={setPrompt} 
                disabled={isLoading} 
                onEnhance={handleEnhancePrompt}
                isEnhancing={isEnhancingPrompt}
              />
              <DurationSelector
                duration={duration}
                setDuration={setDuration}
                disabled={isLoading}
              />
              <div className="flex flex-col sm:flex-row gap-4">
                  <button
                    onClick={handleGenerateClick}
                    disabled={isLoading || !imageBase64 || !prompt}
                    className="w-full flex items-center justify-center gap-2 px-6 py-3 font-bold text-white bg-purple-600 rounded-lg shadow-lg hover:bg-purple-700 disabled:bg-gray-600 disabled:cursor-not-allowed transition-all duration-300 transform hover:scale-105 disabled:scale-100"
                  >
                    <MagicWandIcon className="w-5 h-5" />
                    {isLoading ? 'Animating...' : 'Bring to Life'}
                  </button>
                  <div className="flex-grow flex flex-col sm:flex-row gap-4">
                    {generatedVideoUrl && !isLoading && (
                      <button
                        onClick={handleDownloadClick}
                        className="w-full sm:w-auto flex-grow flex items-center justify-center gap-2 px-6 py-3 font-semibold text-white bg-green-600 rounded-lg hover:bg-green-700 transition-colors duration-300"
                      >
                        <DownloadIcon className="w-5 h-5" />
                        Download
                      </button>
                    )}
                    <button
                        onClick={resetState}
                        disabled={isLoading}
                        className="w-full sm:w-auto flex-grow px-6 py-3 font-semibold bg-gray-700 rounded-lg hover:bg-gray-600 disabled:opacity-50 transition-colors duration-300"
                    >
                        Reset
                    </button>
                  </div>
              </div>
            </div>

            {/* Output Column */}
            <div className={`bg-gray-900/70 rounded-lg flex items-center justify-center p-4 border border-gray-700 ${getAspectRatioClass()}`}>
              {isLoading && <Loader progress={progress} />}
              {!isLoading && generatedVideoUrl && <VideoPlayer src={generatedVideoUrl} ref={videoRef} />}
              {!isLoading && !generatedVideoUrl && (
                <div className="text-center text-gray-500">
                  <p className="text-lg font-medium">Your creation will appear here</p>
                  <p className="text-sm">Upload an image and write a prompt to start</p>
                </div>
              )}
            </div>
          </div>
        </main>
      </div>
    </div>
  );
};

export default App;