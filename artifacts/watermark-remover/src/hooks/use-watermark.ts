import { useState, useCallback, useRef } from "react";
import { removeGeminiWatermark } from "@/lib/watermark-remover";

interface ProcessWatermarkResult {
  resultUrl: string;
  hadWatermark: boolean;
}

interface UseProcessWatermarkReturn {
  processImage: (file: File) => Promise<void>;
  isProcessing: boolean;
  error: string | null;
  result: ProcessWatermarkResult | null;
  reset: () => void;
}

export function useProcessWatermark(): UseProcessWatermarkReturn {
  const [isProcessing, setIsProcessing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<ProcessWatermarkResult | null>(null);
  const resultUrlRef = useRef<string | null>(null);

  const revokeCurrentResult = useCallback(() => {
    if (resultUrlRef.current) {
      URL.revokeObjectURL(resultUrlRef.current);
      resultUrlRef.current = null;
    }
  }, []);

  const processImage = useCallback(async (file: File) => {
    revokeCurrentResult();
    setIsProcessing(true);
    setError(null);
    setResult(null);

    try {
      const baseUrl = import.meta.env.BASE_URL;
      const outcome = await removeGeminiWatermark(file, baseUrl);
      resultUrlRef.current = outcome.resultUrl;
      setResult(outcome);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to process image");
    } finally {
      setIsProcessing(false);
    }
  }, [revokeCurrentResult]);

  const reset = useCallback(() => {
    revokeCurrentResult();
    setIsProcessing(false);
    setError(null);
    setResult(null);
  }, [revokeCurrentResult]);

  return { processImage, isProcessing, error, result, reset };
}
