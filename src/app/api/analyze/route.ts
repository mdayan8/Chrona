import { NextResponse } from "next/server";

export async function POST(request: Request) {
  try {
    const { imageBase64, mimeType } = await request.json();
    const apiKey = process.env.GEMINI_API_KEY;

    if (!apiKey) {
      return NextResponse.json(
        { error: "GEMINI_API_KEY is not configured on the server." },
        { status: 500 }
      );
    }

    // Strip header prefix if present (e.g. "data:image/jpeg;base64,")
    const base64Data = imageBase64.replace(/^data:image\/\w+;base64,/, "");

    const systemPrompt = `You are the Chrona OS Multimodal Analyzer ("Reality Decompiler").
Analyze the uploaded photo of an interior room. You must do two tasks:
1. Decompile the photo into an initial "WorldGraph" JSON structure representing the actual items, camera angle, and lighting in the photo.
2. Formulate 3 distinct remodel versions (Luxury Penthouse, Cyberpunk Neon, Minimal Scandinavian). For each version, generate a visual prompt for an image generator and the updated WorldGraph scene modifications.

CRITICAL FOR VISUAL CONSISTENCY:
Each remodel version's "visualPrompt" MUST describe the exact same room structure, layout, walls, floor, and window alignment as the decompiled initial photo. It should only describe slight, targeted, surgical modifications of the existing furniture materials, fabric colors, lighting mood, or small additions.
Example format for visualPrompt: "A high-resolution photograph of the exact same room layout, contemporary sofa, and window placement from the original photo, but the fabric contemporary sofa is now swapped for premium white leather, keeping the coffee table and plant in their original coordinates, under warm golden sunset lighting, 8k resolution."
Never describe a completely different room. The structural layout and perspective must remain identical.

You must output a STRICT JSON response (and nothing else) with the following structure:
{
  "roomSummary": "A short 1-sentence developer-style commit message of the analyzed photo",
  "initialWorldGraph": {
    "id": "wg_uploaded",
    "title": "Uploaded Room Space",
    "camera": { "position": [0, 1.8, -3.5], "rotation": [12, 0, 0], "fov": 60 },
    "environment": { "weather": "sunny", "timeOfDay": "morning", "background": "custom-upload" },
    "lighting": { "intensity": 0.8, "color": "#FFFDF6", "shadows": true, "time": "day" },
    "objects": [
      // Create a list of 3-5 main furniture/objects detected in the uploaded photo.
      // Give them positions based on where they appear (e.g., center: x=0, left: x=-1.2, right: x=1.3).
      // Standard scale, types (sofa, chair, table, plant, lamp), and materials based on the photo.
    ]
  },
  "versions": {
    "luxury": {
      "branchName": "luxury-penthouse",
      "prompt": "Turn this room into a high-end luxury penthouse with marble accents",
      "reason": "Re-designed with premium marble finishes and warm atmospheric lighting",
      "changes": [
        { "action": "UPDATE", "object": "Lighting", "property": "color", "old": "#FFFDF6", "new": "#FFF0E0" },
        { "action": "UPDATE", "object": "Contemporary Sofa", "property": "material", "old": "fabric", "new": "premium leather" }
        // Add 1-2 more logical changes
      ],
      "visualPrompt": "high-end luxury penthouse room with marble finishes, leather designer sofas, warm sunset atmospheric lighting, photorealistic interior design, 8k resolution"
    },
    "cyberpunk": {
      "branchName": "cyberpunk-neon",
      "prompt": "Remake this room with a dark futuristic cyberpunk neon aesthetic",
      "reason": "Added glowing holographic elements and custom purple-blue neon lights",
      "changes": [
        { "action": "UPDATE", "object": "Lighting", "property": "color", "old": "#FFFDF6", "new": "#A855F7" },
        { "action": "UPDATE", "object": "Lighting", "property": "time", "old": "day", "new": "neon" }
        // Add 1-2 more logical changes
      ],
      "visualPrompt": "dark futuristic cyberpunk interior room, glowing purple and blue neon strip lights, holographic wall decor, advanced high tech design, photorealistic, 8k resolution"
    },
    "minimal": {
      "branchName": "minimal-scandinavian",
      "prompt": "Declutter and simplify the design into a minimal Scandinavian aesthetic",
      "reason": "Cleaned up layout, set clean oak finishes, and maximized natural daylight",
      "changes": [
        { "action": "UPDATE", "object": "Environment", "property": "weather", "old": "sunny", "new": "cloudy" }
        // Add 1-2 more logical changes
      ],
      "visualPrompt": "minimalist Scandinavian clean bedroom design, bright natural daylight, light oak wood finishes, gray linen sofa, simple green plant, hyperrealistic, 8k"
    }
  }
}

Ensure the output is valid JSON and strictly follows this structure. Return only the JSON block.`;

    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash:generateContent?key=${apiKey}`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          contents: [
            {
              parts: [
                { text: systemPrompt },
                {
                  inlineData: {
                    mimeType: mimeType || "image/jpeg",
                    data: base64Data,
                  },
                },
              ],
            },
          ],
          generationConfig: {
            responseMimeType: "application/json",
          },
        }),
      }
    );

    if (!response.ok) {
      const errText = await response.text();
      return NextResponse.json(
        { error: `Gemini Multimodal API Error: ${errText}` },
        { status: response.status }
      );
    }

    const data = await response.json();
    const textOutput = data.candidates?.[0]?.content?.parts?.[0]?.text;

    if (!textOutput) {
      return NextResponse.json(
        { error: "Received empty response from Gemini Multimodal API." },
        { status: 500 }
      );
    }

    const parsedData = JSON.parse(textOutput);
    return NextResponse.json(parsedData);
  } catch (error: any) {
    console.error("Multimodal API Error in /api/analyze:", error);
    return NextResponse.json(
      { error: error.message || "Internal Server Error" },
      { status: 500 }
    );
  }
}
