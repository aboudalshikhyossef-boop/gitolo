import React, { useRef, useState, useEffect } from 'react';

const generatedLogo = '/src/assets/images/gitolo_logo_1782683349943.jpg';

interface LogoProps {
  className?: string;
  imageClassName?: string;
}

export function Logo({ className = "", imageClassName = "" }: LogoProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [rotate, setRotate] = useState({ x: 0, y: 0 });
  const [isHovered, setIsHovered] = useState(false);

  // Fallback image path candidates
  const imageCandidates = [
    '/Gemini_Generated_Image_xe58i2xe58i2xe58.jpg',
    '/src/assets/images/Gemini_Generated_Image_xe58i2xe58i2xe58.jpg',
    generatedLogo,
    '/public/Gemini_Generated_Image_xe58i2xe58i2xe58.jpg'
  ];

  const [imgSrc, setImgSrc] = useState(imageCandidates[0]);
  const [candidateIndex, setCandidateIndex] = useState(0);

  const handleImageError = () => {
    if (candidateIndex < imageCandidates.length - 1) {
      const nextIndex = candidateIndex + 1;
      setCandidateIndex(nextIndex);
      setImgSrc(imageCandidates[nextIndex]);
    }
  };

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const card = containerRef.current;
    if (!card) return;

    const rect = card.getBoundingClientRect();
    const width = rect.width;
    const height = rect.height;

    // Mouse position relative to element center
    const mouseX = e.clientX - rect.left - width / 2;
    const mouseY = e.clientY - rect.top - height / 2;

    // Calculate rotation degree (max 15deg)
    const rotateX = -(mouseY / (height / 2)) * 15;
    const rotateY = (mouseX / (width / 2)) * 15;

    setRotate({ x: rotateX, y: rotateY });
  };

  const handleMouseLeave = () => {
    setIsHovered(false);
    setRotate({ x: 0, y: 0 });
  };

  return (
    <div
      ref={containerRef}
      onMouseMove={handleMouseMove}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={handleMouseLeave}
      className={`relative cursor-pointer transform-gpu perspective-1000 transition-transform duration-200 ease-out ${className}`}
      style={{
        transform: `rotateX(${rotate.x}deg) rotateY(${rotate.y}deg)`,
        transformStyle: 'preserve-3d',
      }}
    >
      {/* 3D Soft Electric Neon Glow Shadow underneath */}
      <div 
        className={`absolute inset-0 rounded-[2rem] blur-[32px] bg-gradient-to-tr from-[#0066ff]/80 to-[#00d2ff]/80 transition-all duration-300 pointer-events-none ${
          isHovered ? 'opacity-100 scale-115 shadow-[0_0_50px_rgba(0,210,255,0.5)]' : 'opacity-70 scale-100'
        }`}
        style={{ transform: 'translateZ(-15px)' }}
      />
      
      {/* Brand Logo Image with frosted glowing border container */}
      <div 
        className="relative z-10 rounded-3xl overflow-hidden border border-white/10 shadow-[0_15px_35px_rgba(0,102,255,0.3)] bg-slate-950/80 backdrop-blur-md p-1.5 transition-all duration-300"
        style={{ transform: 'translateZ(20px)' }}
      >
        <img
          src={imgSrc}
          onError={handleImageError}
          alt="GITOLO Brand Logo"
          referrerPolicy="no-referrer"
          className={`relative z-10 rounded-[1.3rem] object-cover transition-all duration-300 ${imageClassName}`}
        />
      </div>
    </div>
  );
}
