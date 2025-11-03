
import React, { useState, useEffect } from 'react';

const loadingMessages = [
  "Warming up the AI artists...",
  "Painting the first frame...",
  "Stretching the canvas of reality...",
  "Animating the pixels...",
  "Consulting the digital muses...",
  "Rendering the impossible...",
  "Almost there, adding the final touches..."
];

interface LoaderProps {
  progress: number | null;
}

export const Loader: React.FC<LoaderProps> = ({ progress }) => {
  const [messageIndex, setMessageIndex] = useState(0);

  useEffect(() => {
    const intervalId = setInterval(() => {
      setMessageIndex((prevIndex) => (prevIndex + 1) % loadingMessages.length);
    }, 3000); // Change message every 3 seconds

    return () => clearInterval(intervalId);
  }, []);

  return (
    <div className="text-center p-4 w-full max-w-sm">
      <svg
        className="animate-spin h-12 w-12 text-purple-400 mx-auto"
        xmlns="http://www.w3.org/2000/svg"
        fill="none"
        viewBox="0 0 24 24"
      >
        <circle
          className="opacity-25"
          cx="12"
          cy="12"
          r="10"
          stroke="currentColor"
          strokeWidth="4"
        ></circle>
        <path
          className="opacity-75"
          fill="currentColor"
          d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
        ></path>
      </svg>
      <p className="mt-4 text-lg font-semibold text-gray-300">Generating your video</p>

      {progress !== null && (
        <div className="mt-4 w-full">
            <div className="w-full bg-gray-700 rounded-full h-2.5">
                <div
                className="bg-purple-500 h-2.5 rounded-full transition-all duration-500 ease-linear"
                style={{ width: `${progress}%` }}
                ></div>
            </div>
            <p className="text-sm text-purple-300 mt-2 font-mono">{progress}% Complete</p>
        </div>
      )}

      <p className="text-gray-400 mt-2 min-h-[40px]">{loadingMessages[messageIndex]}</p>
    </div>
  );
};
