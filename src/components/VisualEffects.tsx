import React from 'react';

export const VHSOverlay: React.FC = () => {
  return (
    <>
      <div className="vhs-overlay" />
      <div className="vhs-scanline" />
      <div className="star-field" />
      <div className="shooting-star" style={{ top: '10%', left: '80%', animationDelay: '0s' }} />
      <div className="shooting-star" style={{ top: '30%', left: '90%', animationDelay: '2s' }} />
      <div className="shooting-star" style={{ top: '50%', left: '70%', animationDelay: '4s' }} />
    </>
  );
};

export const GlitchText: React.FC<{ text: string; className?: string }> = ({ text, className }) => {
  return (
    <span className={className} style={{ position: 'relative', display: 'inline-block' }}>
      <span className="glitch-text" data-text={text}>
        {text}
      </span>
    </span>
  );
};
