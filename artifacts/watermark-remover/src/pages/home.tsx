import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Sparkles, Download, ArrowRight, RefreshCcw, Zap, Shield, Check, Info } from "lucide-react";
import { useProcessWatermark } from "@/hooks/use-watermark";
import { useToast } from "@/hooks/use-toast";
import { ImageUploader } from "@/components/ImageUploader";
import { CompareSlider } from "@/components/CompareSlider";

export default function Home() {
  const { toast } = useToast();
  const [file, setFile] = useState<File | null>(null);
  const [originalImageObjUrl, setOriginalImageObjUrl] = useState<string | null>(null);

  const { processImage, isProcessing, error, result, reset } = useProcessWatermark();

  useEffect(() => {
    if (error) {
      toast({
        title: "Processing Failed",
        description: error,
        variant: "destructive",
      });
    }
  }, [error, toast]);

  useEffect(() => {
    if (result && !result.hadWatermark) {
      toast({
        title: "No Watermark Detected",
        description: "This image does not appear to have a Gemini watermark in the expected location.",
      });
    }
  }, [result, toast]);

  const handleFileSelect = (selectedFile: File | null) => {
    if (originalImageObjUrl) {
      URL.revokeObjectURL(originalImageObjUrl);
    }
    reset();
    setFile(selectedFile);

    if (selectedFile) {
      setOriginalImageObjUrl(URL.createObjectURL(selectedFile));
    } else {
      setOriginalImageObjUrl(null);
    }
  };

  const handleProcess = () => {
    if (!file) return;
    processImage(file);
  };

  const handleDownload = () => {
    if (!result?.resultUrl || !file) return;
    const link = document.createElement("a");
    link.href = result.resultUrl;
    link.download = `cleaned_${file.name.replace(/\.[^.]+$/, "")}.png`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleReset = () => {
    handleFileSelect(null);
  };

  const showResult = !!result?.resultUrl;

  return (
    <div className="min-h-screen relative overflow-hidden">
      {/* Decorative Background */}
      <div className="absolute inset-0 z-0 pointer-events-none">
        <img
          src={`${import.meta.env.BASE_URL}images/bg-pattern.png`}
          alt="Background"
          className="w-full h-full object-cover opacity-50 mix-blend-multiply"
        />
        <div className="absolute top-[-20%] left-[-10%] w-[50%] h-[50%] rounded-full bg-primary/10 blur-[120px]" />
        <div className="absolute bottom-[-20%] right-[-10%] w-[50%] h-[50%] rounded-full bg-accent blur-[120px]" />
      </div>

      <div className="relative z-10 max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-24">
        {/* Header */}
        <div className="text-center mb-12">
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            className="inline-flex items-center justify-center px-4 py-1.5 mb-6 rounded-full bg-primary/10 text-primary text-sm font-semibold tracking-wide border border-primary/20"
          >
            <Zap className="w-4 h-4 mr-2" />
            100% Client-side &middot; Instant &middot; Pixel-perfect
          </motion.div>
          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="text-4xl md:text-5xl lg:text-6xl font-display font-extrabold text-foreground mb-4"
          >
            Gemini Watermark{" "}
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary to-blue-400">
              Remover
            </span>
          </motion.h1>
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="text-lg md:text-xl text-muted-foreground max-w-2xl mx-auto"
          >
            Remove the Gemini AI watermark from generated images using a precise mathematical
            algorithm. No AI guessing — lossless, instant, and private.
          </motion.p>
        </div>

        {/* Main Content Area */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3, duration: 0.5 }}
          className="bg-card/80 backdrop-blur-xl border border-card-border shadow-floating rounded-3xl p-6 md:p-8"
        >
          <AnimatePresence mode="wait">
            {!showResult ? (
              <motion.div
                key="upload-state"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start"
              >
                <div
                  className={`transition-all duration-500 ease-in-out ${
                    file ? "lg:col-span-7" : "lg:col-span-8 lg:col-start-3"
                  }`}
                >
                  <ImageUploader file={file} onFileSelect={handleFileSelect} />
                </div>

                {file && (
                  <motion.div
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    className="lg:col-span-5 space-y-6 bg-muted/30 p-6 rounded-2xl border border-border"
                  >
                    <div className="flex items-start gap-3 p-4 rounded-xl bg-primary/5 border border-primary/20">
                      <Info className="w-5 h-5 text-primary mt-0.5 shrink-0" />
                      <p className="text-sm text-muted-foreground leading-relaxed">
                        This tool specifically removes the <strong className="text-foreground">Gemini watermark</strong> (bottom-right corner logo) from images generated by Google Gemini.
                      </p>
                    </div>

                    <button
                      onClick={handleProcess}
                      disabled={isProcessing}
                      className="w-full group relative px-6 py-4 rounded-xl font-bold text-white bg-gradient-to-r from-primary to-blue-600 shadow-[0_0_20px_rgba(37,99,235,0.3)] hover:shadow-[0_0_25px_rgba(37,99,235,0.5)] transition-all duration-300 disabled:opacity-70 disabled:cursor-not-allowed overflow-hidden"
                    >
                      <div className="absolute inset-0 w-full h-full bg-white/20 translate-y-full group-hover:translate-y-0 transition-transform duration-300 ease-out" />
                      <span className="relative flex items-center justify-center">
                        {isProcessing ? (
                          <>
                            <svg className="w-5 h-5 mr-2 animate-spin" fill="none" viewBox="0 0 24 24">
                              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                            </svg>
                            Processing...
                          </>
                        ) : (
                          <>
                            Remove Watermark
                            <ArrowRight className="w-5 h-5 ml-2 group-hover:translate-x-1 transition-transform" />
                          </>
                        )}
                      </span>
                    </button>

                    <p className="text-xs text-center text-muted-foreground">
                      Images are processed entirely in your browser. Nothing is uploaded.
                    </p>
                  </motion.div>
                )}
              </motion.div>
            ) : (
              <motion.div
                key="result-state"
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                className="space-y-8"
              >
                <div className="text-center">
                  <div className="inline-flex items-center gap-2 mb-2 px-3 py-1 rounded-full bg-green-500/10 text-green-600 text-sm font-semibold border border-green-500/20">
                    <Check className="w-4 h-4" />
                    Watermark removed successfully
                  </div>
                  <h3 className="text-2xl font-display font-bold text-foreground">
                    Here is your result
                  </h3>
                  <p className="text-muted-foreground mt-1">
                    Drag the slider to compare before and after.
                  </p>
                </div>

                <div className="max-w-4xl mx-auto rounded-2xl overflow-hidden border border-border shadow-xl">
                  {originalImageObjUrl && result.resultUrl && (
                    <CompareSlider
                      originalImage={originalImageObjUrl}
                      processedImage={result.resultUrl}
                    />
                  )}
                </div>

                <div className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-4">
                  <button
                    onClick={handleReset}
                    className="px-6 py-3 rounded-xl font-semibold text-foreground bg-secondary hover:bg-secondary/80 border border-secondary-border transition-all flex items-center"
                  >
                    <RefreshCcw className="w-4 h-4 mr-2" />
                    Process Another
                  </button>
                  <button
                    onClick={handleDownload}
                    className="px-8 py-3 rounded-xl font-bold text-white bg-primary shadow-lg shadow-primary/25 hover:shadow-xl hover:shadow-primary/40 hover:-translate-y-0.5 active:translate-y-0 transition-all flex items-center"
                  >
                    <Download className="w-5 h-5 mr-2" />
                    Download PNG
                  </button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>

        {/* Features Section */}
        {!showResult && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.6 }}
            className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-16 text-center"
          >
            {[
              {
                icon: <Zap className="w-5 h-5" />,
                title: "Instant & Free",
                desc: "Processed entirely in your browser. No uploads, no waiting, no cost.",
              },
              {
                icon: <Sparkles className="w-5 h-5" />,
                title: "Pixel-Perfect",
                desc: "Uses Reverse Alpha Blending — a mathematical formula, not AI guessing.",
              },
              {
                icon: <Shield className="w-5 h-5" />,
                title: "100% Private",
                desc: "Your image never leaves your device. Fully offline-capable.",
              },
            ].map((feature, i) => (
              <div
                key={i}
                className="p-6 rounded-2xl bg-card/50 backdrop-blur-sm border border-card-border"
              >
                <div className="inline-flex items-center justify-center w-10 h-10 rounded-xl bg-primary/10 text-primary mb-3">
                  {feature.icon}
                </div>
                <h4 className="font-display font-semibold text-foreground mb-2">{feature.title}</h4>
                <p className="text-sm text-muted-foreground">{feature.desc}</p>
              </div>
            ))}
          </motion.div>
        )}
      </div>
    </div>
  );
}
