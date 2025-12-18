import React from 'react';
import { useNavigate } from 'react-router-dom';

export default function FigmaLanding() {
  const navigate = useNavigate();

  return (
    <div className="relative min-h-screen overflow-hidden bg-slate-950 flex flex-col items-center justify-center p-4">
      {/* Background image */}
      <img
        src="/img/back2.jpg"
        alt=""
        className="absolute inset-0 h-full w-full object-cover opacity-100"
      />
      {/* Dark overlay gradient */}
      <div className="absolute inset-0 bg-gradient-to-br from-slate-950/20 via-purple-950/10 to-slate-950/20"></div>

      {/* Decorative elements */}
      <div className="absolute top-0 left-0 w-full h-full overflow-hidden pointer-events-none">
        <div className="absolute -top-1/2 -left-1/4 w-[600px] h-[600px] rounded-full bg-purple-500/10 blur-3xl"></div>
        <div className="absolute -bottom-1/2 -right-1/4 w-[600px] h-[600px] rounded-full bg-indigo-500/10 blur-3xl"></div>
      </div>

      {/* Main content */}
      <div className="relative z-10 flex flex-col items-center text-center max-w-4xl w-full">
        {/* Logo */}
        <div className="mb-8 animate-fade-in">
          <img 
            src="/img/logo white.png" 
            alt="GrowED KDU Logo" 
            className="h-16 w-auto mx-auto drop-shadow-lg"
          />
        </div>

        {/* Main heading */}
        <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold text-white mb-6 leading-tight drop-shadow-lg">
          Together we learn,
          <br />
          together we achieve,
          <br />
          together we grow stronger.
        </h1>

        {/* Subtitle */}
        <p className="text-lg md:text-xl text-slate-200 mb-12 max-w-2xl drop-shadow-md">
          Empowering KDU students and mentors with intuitive tools for academic success and personal growth.
        </p>

        {/* CTA Button */}
        <button
          onClick={() => navigate('/login')}
          className="bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700 text-white font-semibold py-4 px-8 rounded-full text-lg transition-all duration-300 transform hover:scale-105 shadow-lg shadow-indigo-500/50 flex items-center gap-2 drop-shadow-lg"
        >
          Let's Start
          <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
            <path fillRule="evenodd" d="M10.293 5.293a1 1 0 011.414 0l4 4a1 1 0 010 1.414l-4 4a1 1 0 01-1.414-1.414L12.586 11H5a1 1 0 110-2h7.586l-2.293-2.293a1 1 0 010-1.414z" clipRule="evenodd" />
          </svg>
        </button>

        {/* Decorative dots */}
        <div className="mt-16 flex gap-4">
          <div className="w-3 h-3 rounded-full bg-indigo-400/40"></div>
          <div className="w-3 h-3 rounded-full bg-purple-400/40"></div>
          <div className="w-3 h-3 rounded-full bg-pink-400/40"></div>
        </div>
      </div>
    </div>
  );
}