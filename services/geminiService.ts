

import { GoogleGenAI } from "@google/genai";

type AspectRatio = '1:1' | '16:9' | '9:16';

interface VideoGenerationResult {
  url: string;
  blob: Blob;
}

// This function will be called from the App component
export const generateVideoFromImage = async (
  prompt: string, 
  imageBase64: string, 
  aspectRatio: AspectRatio,
  durationSeconds: number,
  onProgress: (progress: number) => void
): Promise<VideoGenerationResult> => {
  // A new GoogleGenAI instance is created for each call to ensure it uses the latest API key.
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  if (!ai) {
    throw new Error('GoogleGenAI instance could not be created.');
  }

  const mimeType = imageBase64.split(';')[0].split(':')[1];
  const base64Data = imageBase64.split(',')[1];
  
  try {
    let operation = await ai.models.generateVideos({
      model: 'veo-3.1-fast-generate-preview',
      prompt: prompt,
      image: {
        imageBytes: base64Data,
        mimeType: mimeType,
      },
      config: {
        numberOfVideos: 1,
        resolution: '720p',
        aspectRatio: aspectRatio,
        durationSeconds: durationSeconds
      }
    });

    // Poll for the result
    while (!operation.done) {
      await new Promise(resolve => setTimeout(resolve, 5000)); // Wait for 5 seconds before checking again
      operation = await ai.operations.getVideosOperation({ operation: operation });
      
      const progress = (operation.metadata as any)?.progressPercent;
      if (typeof progress === 'number') {
        onProgress(progress);
      }
    }

    if (operation.error) {
        throw new Error(`Video generation failed: ${operation.error.message}`);
    }

    const downloadLink = operation.response?.generatedVideos?.[0]?.video?.uri;

    if (!downloadLink) {
      throw new Error('Video generation succeeded, but no download link was provided.');
    }

    // The response.body contains the MP4 bytes. You must append an API key when fetching from the download link.
    const response = await fetch(`${downloadLink}&key=${process.env.API_KEY}`);
    if(!response.ok) {
        const errorText = await response.text();
        throw new Error(`Failed to download video: ${response.status} ${response.statusText} - ${errorText}`);
    }
    const videoBlob = await response.blob();
    return {
      url: URL.createObjectURL(videoBlob),
      blob: videoBlob,
    };
  } catch (error) {
    console.error("Error in generateVideoFromImage:", error);
    if (error instanceof Error) {
        throw new Error(error.message);
    }
    throw new Error("An unknown error occurred during video generation.");
  }
};

export const enhancePrompt = async (currentPrompt: string): Promise<string> => {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  if (!ai) {
    throw new Error('GoogleGenAI instance could not be created.');
  }

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: `Please enhance this user's prompt for an AI video generator: "${currentPrompt}"`,
      config: {
        systemInstruction: "You are an expert in writing creative and effective prompts for video generation AI. Take the user's input and enhance it to be more descriptive, evocative, and cinematic. The output should be a single, concise prompt, no longer than 2 sentences. Do not add any introductory text like 'Here is the enhanced prompt:'.",
        maxOutputTokens: 100,
      }
    });

    return response.text.trim();
  } catch(error) {
    console.error("Error enhancing prompt:", error);
    if (error instanceof Error) {
      throw new Error(error.message);
    }
    throw new Error("An unknown error occurred while enhancing the prompt.");
  }
};