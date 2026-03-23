import React, { useCallback } from "react";
import { useDropzone } from "react-dropzone";
import { UploadCloud, Image as ImageIcon, X } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

interface ImageUploaderProps {
  file: File | null;
  onFileSelect: (file: File | null) => void;
}

export function ImageUploader({ file, onFileSelect }: ImageUploaderProps) {
  const onDrop = useCallback((acceptedFiles: File[]) => {
    if (acceptedFiles && acceptedFiles.length > 0) {
      onFileSelect(acceptedFiles[0]);
    }
  }, [onFileSelect]);

  const { getRootProps, getInputProps, isDragActive, isDragReject } = useDropzone({
    onDrop,
    accept: {
      'image/jpeg': ['.jpeg', '.jpg'],
      'image/png': ['.png'],
      'image/webp': ['.webp']
    },
    maxFiles: 1,
    multiple: false
  });

  const removeFile = (e: React.MouseEvent) => {
    e.stopPropagation();
    onFileSelect(null);
  };

  return (
    <div className="w-full">
      <AnimatePresence mode="wait">
        {!file ? (
          <motion.div
            key="dropzone"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95 }}
            {...getRootProps()}
            className={`
              relative overflow-hidden rounded-2xl border-2 border-dashed
              transition-all duration-300 ease-out cursor-pointer
              flex flex-col items-center justify-center min-h-[320px] p-8 text-center
              ${isDragActive 
                ? "border-primary bg-primary/5 ring-4 ring-primary/10" 
                : isDragReject
                  ? "border-destructive bg-destructive/5"
                  : "border-border hover:border-primary/50 hover:bg-accent/50 bg-card"
              }
            `}
          >
            <input {...getInputProps()} />
            
            <div className={`p-4 rounded-full mb-4 transition-colors duration-300 ${isDragActive ? "bg-primary/20 text-primary" : "bg-muted text-muted-foreground"}`}>
              <UploadCloud className="w-8 h-8" />
            </div>
            
            <h3 className="text-xl font-display font-semibold mb-2">
              {isDragActive ? "Drop image here" : "Upload an image"}
            </h3>
            <p className="text-muted-foreground text-sm max-w-xs mx-auto">
              Drag and drop your image here, or click to browse. Supports JPG, PNG, and WebP up to 10MB.
            </p>
          </motion.div>
        ) : (
          <motion.div
            key="preview"
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="relative rounded-2xl overflow-hidden border border-border shadow-subtle bg-muted/20"
          >
            <img 
              src={URL.createObjectURL(file)} 
              alt="Preview" 
              className="w-full h-[320px] object-contain"
            />
            
            <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent pointer-events-none" />
            
            <div className="absolute bottom-4 left-4 right-4 flex items-center justify-between">
              <div className="flex items-center space-x-3 text-white">
                <div className="p-2 bg-white/20 backdrop-blur-md rounded-lg">
                  <ImageIcon className="w-4 h-4" />
                </div>
                <div className="text-left">
                  <p className="text-sm font-medium truncate max-w-[200px]">{file.name}</p>
                  <p className="text-xs text-white/70">{(file.size / (1024 * 1024)).toFixed(2)} MB</p>
                </div>
              </div>
              
              <button
                onClick={removeFile}
                className="p-2 bg-white/20 hover:bg-destructive/80 hover:text-white text-white backdrop-blur-md rounded-full transition-all duration-200"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
