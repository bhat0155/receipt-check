import { ImageAnnotatorClient } from "@google-cloud/vision";

const client = new ImageAnnotatorClient();

export const ocrService = {
    // send the image buffer to Google Cloud Vision and return the detected text
    async extractText(imageBuffer: Buffer): Promise<string> {
        // send the image buffer to google
        const [result] = await client.documentTextDetection({
            image: {
                content: imageBuffer
            }
        });
        // extract text from result
        const fullText = result.fullTextAnnotation?.text;

        if (!fullText) {
            throw new Error("no text found in this image");
        }
        return fullText;
    }
};
