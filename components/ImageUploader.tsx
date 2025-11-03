
import React, { useRef } from 'react';
import { UploadIcon } from './Icons';

interface ImageUploaderProps {
  imageBase64: string | null;
  onImageChange: (file: File | null) => void;
  disabled: boolean;
  aspectRatio: '1:1' | '16:9' | '9:16';
}

export const ImageUploader: React.FC<ImageUploaderProps> = ({ imageBase64, onImageChange, disabled, aspectRatio }) => {
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      onImageChange(file);
    }
  };

  const handleAreaClick = () => {
    fileInputRef.current?.click();
  };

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
    <div className="w-full">
      <label className="block text-sm font-medium text-gray-300 mb-2">1. Upload your photo</label>
      <div
        className={`relative w-full border-2 border-dashed rounded-lg flex items-center justify-center transition-all duration-300 ${
          disabled ? 'cursor-not-allowed bg-gray-800' : 'cursor-pointer hover:border-purple-500 hover:bg-gray-800/80'
        } ${imageBase64 ? 'border-purple-600' : 'border-gray-600'} ${getAspectRatioClass()}`}
        onClick={!disabled ? handleAreaClick : undefined}
      >
        <input
          type="file"
          ref={fileInputRef}
          onChange={handleFileChange}
          accept="image/*"
          capture="environment"
          className="hidden"
          disabled={disabled}
        />
        {imageBase64 ? (
          <img src={imageBase64} alt="Preview" className="w-full h-full object-cover rounded-lg" />
        ) : (
          <div className="text-center text-gray-500">
            <UploadIcon className="w-12 h-12 mx-auto mb-2" />
            <p className="font-semibold">Click to upload or take a photo</p>
            <p className="text-xs">PNG, JPG, or WEBP</p>
          </div>
        )}
      </div>
    </div>
  );
};
