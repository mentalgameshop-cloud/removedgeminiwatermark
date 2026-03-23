import React, { useState, useRef, useEffect } from "react";
import { motion, useMotionValue, useTransform } from "framer-motion";
import { GripVertical } from "lucide-react";

interface CompareSliderProps {
  originalImage: string;
  processedImage: string;
  className?: string;
}

export function CompareSlider({ originalImage, processedImage, className = "" }: CompareSliderProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [sliderPosition, setSliderPosition] = useState(50); // percentage 0-100
  const [isDragging, setIsDragging] = useState(false);

  const handlePointerDown = () => setIsDragging(true);
  const handlePointerUp = () => setIsDragging(false);

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement> | React.MouseEvent<HTMLDivElement>) => {
    if (!isDragging || !containerRef.current) return;
    
    const rect = containerRef.current.getBoundingClientRect();
    const x = Math.max(0, Math.min(e.clientX - rect.left, rect.width));
    const percentage = (x / rect.width) * 100;
    
    setSliderPosition(percentage);
  };

  return (
    <div 
      ref={containerRef}
      className={`relative w-full overflow-hidden rounded-2xl select-none cursor-ew-resize touch-none shadow-floating ${className}`}
      style={{ aspectRatio: "16/9" }}
      onPointerDown={handlePointerDown}
      onPointerUp={handlePointerUp}
      onPointerLeave={handlePointerUp}
      onPointerMove={handlePointerMove}
    >
      {/* Base Image (Processed/After) */}
      <img 
        src={processedImage} 
        alt="Processed" 
        className="absolute inset-0 w-full h-full object-contain bg-muted/30"
        draggable={false}
      />

      {/* Overlay Image (Original/Before) */}
      <div 
        className="absolute inset-0 right-0 overflow-hidden"
        style={{ width: `${sliderPosition}%` }}
      >
        <img 
          src={originalImage} 
          alt="Original" 
          className="absolute inset-0 w-[100vw] max-w-none h-full object-contain bg-muted/30"
          style={{ width: containerRef.current?.offsetWidth || "100%" }}
          draggable={false}
        />
      </div>

      {/* Slider Handle */}
      <div 
        className="absolute top-0 bottom-0 w-1 bg-white/90 shadow-[0_0_10px_rgba(0,0,0,0.3)] z-10"
        style={{ left: `calc(${sliderPosition}% - 2px)` }}
      >
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-8 h-8 bg-white rounded-full flex items-center justify-center shadow-lg text-primary border border-border/50">
          <GripVertical className="w-4 h-4" />
        </div>
      </div>
      
      {/* Labels */}
      <div className="absolute top-4 left-4 px-3 py-1.5 rounded-full bg-black/60 backdrop-blur-md text-white text-xs font-semibold tracking-wide pointer-events-none transition-opacity">
        Before
      </div>
      <div className="absolute top-4 right-4 px-3 py-1.5 rounded-full bg-primary/90 backdrop-blur-md text-white text-xs font-semibold tracking-wide pointer-events-none transition-opacity">
        After
      </div>
    </div>
  );
}
