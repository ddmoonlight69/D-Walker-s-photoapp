import React from 'react';

interface DurationSelectorProps {
  duration: number;
  setDuration: (duration: number) => void;
  disabled: boolean;
}

const durationOptions = [3, 5, 7];

export const DurationSelector: React.FC<DurationSelectorProps> = ({ duration, setDuration, disabled }) => {
  const handleSliderChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    setDuration(parseInt(event.target.value, 10));
  };
  
  return (
    <div className="w-full">
      <label htmlFor="duration" className="block text-sm font-medium text-gray-300 mb-2">3. Set animation duration</label>
      <div className="bg-gray-900/50 border border-gray-600 rounded-lg p-4">
        <div className="flex justify-between items-center">
            <input
                id="duration"
                type="range"
                min="3"
                max="7"
                step="2"
                value={duration}
                onChange={handleSliderChange}
                disabled={disabled}
                className="w-full h-2 bg-gray-700 rounded-lg appearance-none cursor-pointer disabled:cursor-not-allowed thumb:bg-purple-500"
                style={{
                    accentColor: '#8B5CF6'
                }}
            />
        </div>
        <div className="flex justify-between text-xs text-gray-400 mt-2 px-1">
          {durationOptions.map(opt => (
            <span key={opt} className={`font-medium ${duration === opt ? 'text-purple-300' : ''}`}>{opt}s</span>
          ))}
        </div>
      </div>
    </div>
  );
};
