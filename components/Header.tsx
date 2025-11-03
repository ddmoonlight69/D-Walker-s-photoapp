
import React from 'react';
import { FilmIcon } from './Icons';

export const Header: React.FC = () => {
  return (
    <header className="text-center">
      <div className="inline-flex items-center justify-center gap-3">
        <FilmIcon className="w-10 h-10 text-purple-400"/>
        <h1 className="text-4xl sm:text-5xl font-extrabold tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-purple-400 to-pink-500">
          AI Photo Animator
        </h1>
      </div>
      <p className="mt-4 max-w-2xl mx-auto text-lg text-gray-400">
        Upload a photo, describe how you want it to move, and watch AI bring your image to life.
      </p>
    </header>
  );
};
