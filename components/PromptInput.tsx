

import React from 'react';
import { SparklesIcon } from './Icons';

interface PromptInputProps {
  prompt: string;
  setPrompt: (prompt: string) => void;
  disabled: boolean;
  isEnhancing: boolean;
  onEnhance: () => void;
}

const suggestions = [
  "A gentle breeze rustles the leaves",
  "Cinematic pan upwards",
  "Subtle zoom in",
  "Steam rising from the cup",
];

export const PromptInput: React.FC<PromptInputProps> = ({ prompt, setPrompt, disabled, isEnhancing, onEnhance }) => {
  return (
    <div className="w-full">
      <div className="flex justify-between items-center mb-2">
        <label htmlFor="prompt" className="block text-sm font-medium text-gray-300">2. Describe the animation</label>
        <button 
          onClick={onEnhance}
          disabled={disabled || isEnhancing}
          className="flex items-center gap-1.5 px-3 py-1 text-xs bg-purple-800/50 text-purple-300 rounded-full hover:bg-purple-800/80 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
        >
          <SparklesIcon className={`w-3.5 h-3.5 ${isEnhancing ? 'animate-pulse' : ''}`}/>
          {isEnhancing ? 'Enhancing...' : 'Enhance with AI'}
        </button>
      </div>
      <textarea
        id="prompt"
        value={prompt}
        onChange={(e) => setPrompt(e.target.value)}
        placeholder="e.g., 'The clouds move slowly across the sky' or 'A gentle breeze rustles the leaves'"
        disabled={disabled}
        className="w-full h-28 p-3 bg-gray-900/50 border border-gray-600 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-purple-500 transition-all duration-300 resize-none disabled:cursor-not-allowed disabled:opacity-50"
      />
      <div className="mt-3">
          <p className="text-xs text-gray-400 mb-2">Need inspiration? Try one of these:</p>
          <div className="flex flex-wrap gap-2">
              {suggestions.map((s) => (
                  <button
                      key={s}
                      onClick={() => setPrompt(s)}
                      disabled={disabled}
                      className="px-3 py-1 text-xs bg-gray-700 text-gray-300 rounded-full hover:bg-gray-600 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                      aria-label={`Set prompt to: ${s}`}
                  >
                      {s}
                  </button>
              ))}
          </div>
      </div>
    </div>
  );
};