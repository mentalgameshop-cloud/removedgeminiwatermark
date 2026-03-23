import { Router, type IRouter } from "express";
import { RemoveWatermarkBody, RemoveWatermarkResponse } from "@workspace/api-zod";
import { ai } from "@workspace/integrations-gemini-ai";

const MODALITY_IMAGE = "IMAGE";
const MODALITY_TEXT = "TEXT";

const router: IRouter = Router();

router.post("/watermark/remove", async (req, res) => {
  const parsed = RemoveWatermarkBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "Invalid request body" });
    return;
  }

  const { imageBase64, mimeType, additionalInstructions } = parsed.data;

  const prompt = `You are an expert image editor. Your task is to remove any watermarks, logos, text overlays, or stamps from this image. 
  
Remove all watermarks completely and reconstruct the underlying image naturally so it looks clean and authentic. 
Preserve the original quality, colors, and content of the image.
Do NOT add any new watermarks, text, or overlays.
Return ONLY the cleaned image without any watermarks.
${additionalInstructions ? `Additional instructions: ${additionalInstructions}` : ""}`;

  const response = await ai.models.generateContent({
    model: "gemini-3-pro-image-preview",
    contents: [
      {
        role: "user",
        parts: [
          {
            inlineData: {
              mimeType,
              data: imageBase64,
            },
          },
          { text: prompt },
        ],
      },
    ],
    config: {
      responseModalities: [MODALITY_IMAGE, MODALITY_TEXT] as any,
    },
  });

  const candidate = response.candidates?.[0];
  const imagePart = candidate?.content?.parts?.find(
    (part: { inlineData?: { data?: string; mimeType?: string } }) => part.inlineData
  );

  if (!imagePart?.inlineData?.data) {
    req.log.error({ candidate }, "No image data in Gemini response");
    res.status(500).json({ error: "AI did not return an image. Please try again." });
    return;
  }

  const result = RemoveWatermarkResponse.parse({
    imageBase64: imagePart.inlineData.data,
    mimeType: imagePart.inlineData.mimeType || "image/png",
  });

  res.json(result);
});

export default router;
