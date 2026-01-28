import React from 'react';

interface BallProps {
  number: number;
  type: 'red' | 'blue';
  size?: 'sm' | 'md' | 'lg';
}

const Ball: React.FC<BallProps> = ({ number, type, size = 'md' }) => {
  const baseClasses = "flex items-center justify-center rounded-full font-bold shadow-md text-white select-none";
  
  const sizeClasses = {
    sm: "w-8 h-8 text-sm",
    md: "w-10 h-10 text-base",
    lg: "w-12 h-12 text-lg",
  };

  const colorClasses = type === 'red' 
    ? "bg-gradient-to-br from-red-500 to-red-600 border-2 border-red-400" 
    : "bg-gradient-to-br from-blue-500 to-blue-600 border-2 border-blue-400";

  return (
    <div className={`${baseClasses} ${sizeClasses[size]} ${colorClasses}`}>
      {number.toString().padStart(2, '0')}
    </div>
  );
};

export default Ball;