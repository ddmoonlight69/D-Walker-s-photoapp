

import React, { useState } from 'react';
import { InfoIcon } from './Icons';
import { ApiKeyHelp } from './ApiKeyHelp';

interface ApiKeyPromptProps {
  onSelectKey: () => void;
}

export const ApiKeyPrompt: React.FC<ApiKeyPromptProps> = ({ onSelectKey }) => {
  const [showHelp, setShowHelp] = useState(false);

  return (
    <div className="flex items-center justify-center min-h-screen bg-gray-900 p-4">
      <div className="bg-gray-800 p-8 rounded-lg shadow-lg max-w-md w-full border border-purple-700">
        <div className="text-center">
            <h2 className="text-2xl font-bold mb-4 text-purple-300">API Key Required</h2>
            <p className="text-gray-400 mb-6">
            This application requires a Gemini API key to access the Veo model.
            </p>
            <button
            onClick={onSelectKey}
            className="w-full px-6 py-3 font-bold text-white bg-purple-600 rounded-lg shadow-lg hover:bg-purple-700 transition-colors duration-300"
            >
            Select API Key
            </button>
        </div>

        <div className="mt-6 border-t border-gray-700 pt-4">
            <button 
                onClick={() => setShowHelp(!showHelp)}
                className="flex items-center justify-center w-full text-sm text-gray-400 hover:text-purple-300 transition-colors"
            >
                <InfoIcon className="w-4 h-4 mr-2" />
                <span>Why is an API key needed?</span>
            </button>
            {showHelp && <ApiKeyHelp />}
        </div>
      </div>
    </div>
  );
};