import { NextResponse } from "next/server";

export async function POST(request: Request) {
  try {
    const { worldGraph, prompt } = await request.json();
    const apiKey = process.env.GEMINI_API_KEY;

    if (!apiKey) {
      return NextResponse.json(
        { error: "GEMINI_API_KEY is not configured on the server." },
        { status: 500 }
      );
    }

    // Adaptive System Prompt for Gemini to act as the Chrona "Reality Diff Engine"
    const systemPrompt = `You are the Chrona OS Edit Planner Agent ("Reality Diff Engine").
Your job is to act as a Git-style compiler for real-world realities.
You receive a semantic "World Graph" (representing objects, lighting, camera, environment) and a natural language "Prompt" describing edits.

You must output a STRICT JSON response (and nothing else) containing:
1. "reason": A short 1-sentence developer-style commit message explaining the semantic update.
2. "changes": An array of semantic differences (adds, updates, removes) showing exactly what changed.
3. "visualPrompt": A descriptive, high-quality prompt for an image generator (like Pollinations.ai) to render the new state.
4. "motionPrompt": An auto-adaptive, highly structured motion transition prompt for Gemini Omni Flash. It must reason about the structural differences between the previous World Graph and the new edits, and describe a smooth, continuous cinematic video transition (e.g. camera pan, object translations, material morphs, and lighting blends) from the preceding state to the new state.

CRITICAL FOR VISUAL CONSISTENCY:
The "visualPrompt" returned MUST represent a slight, targeted, layout-consistent modification of the current World Graph. It should describe the original room elements and layout precisely, and then specify ONLY the single, subtle, surgical edit requested by the user's prompt.
Example: If the user says "Add a plant", the visualPrompt should be: "A high-resolution photograph of the exact same room, contemporary sofa, and window layout as before, but a small green fig plant has been added in a ceramic pot near the sofa, keeping all other furniture, walls, and lighting 100% identical."
Never describe a completely new or different room. The structural walls, perspective, and core elements must remain consistent.

RULES FOR WORLD GRAPH EDITS:
- Objects: You can add objects (give them new unique IDs, proper scale/rotation/position, materials like "marble", "leather", "oak", "glass", "futuristic", etc.), update existing objects (change material, color, visibility, scale, position), or remove/hide objects (setting visibility to false).
- Environment: Adjust weather ("sunny", "rainy", "sunset", "night", "neon") and timeOfDay ("morning", "noon", "sunset", "night") based on the prompt.
- Lighting: Change color, intensity (0.0 to 1.0), and shadows.
- DO NOT invent new properties outside the schema.
- Keep the ID values consistent for existing objects (e.g., 'sofa-1', 'table-1'). Only change their properties.

Current World Graph:
${JSON.stringify(worldGraph, null, 2)}

User's Prompt:
"${prompt}"

Ensure the output is valid JSON and strictly follows the schema. Output only the JSON block.`;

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
                {
                  text: systemPrompt,
                },
              ],
            },
          ],
          generationConfig: {
            responseMimeType: "application/json",
            responseSchema: {
              type: "OBJECT",
              properties: {
                reason: { type: "STRING" },
                changes: {
                  type: "ARRAY",
                  items: {
                    type: "OBJECT",
                    properties: {
                      action: { type: "STRING", enum: ["ADD", "UPDATE", "REMOVE"] },
                      object: { type: "STRING" },
                      property: { type: "STRING" },
                      old: { type: "STRING" },
                      new: { type: "STRING" },
                    },
                    required: ["action", "object"],
                  },
                },
                visualPrompt: { type: "STRING" },
                motionPrompt: { type: "STRING" },
              },
              required: ["reason", "changes", "visualPrompt", "motionPrompt"],
            },
          },
        }),
      }
    );

    if (!response.ok) {
      const errText = await response.text();
      return NextResponse.json(
        { error: `Gemini API Error: ${errText}` },
        { status: response.status }
      );
    }

    const data = await response.json();
    const textOutput = data.candidates?.[0]?.content?.parts?.[0]?.text;

    if (!textOutput) {
      return NextResponse.json(
        { error: "Received empty response from Gemini API." },
        { status: 500 }
      );
    }

    const parsedData = JSON.parse(textOutput);

    // Apply the changes semantically to the WorldGraph locally on the server (fail-safe & sub-millisecond)
    const updatedGraph = JSON.parse(JSON.stringify(worldGraph));

    if (parsedData.changes && Array.isArray(parsedData.changes)) {
      parsedData.changes.forEach((ch: any) => {
        if (ch.object === "Lighting") {
          if (ch.property && updatedGraph.lighting) {
            (updatedGraph.lighting as any)[ch.property] = ch.new;
          }
        } else if (ch.object === "Environment") {
          if (ch.property && updatedGraph.environment) {
            (updatedGraph.environment as any)[ch.property] = ch.new;
          }
        } else {
          // Find existing object by name or ID
          const obj = updatedGraph.objects.find(
            (o: any) => o.name === ch.object || o.id === ch.object
          );
          if (obj && ch.property) {
            (obj as any)[ch.property] = ch.new;
          } else if (ch.action === "ADD") {
            const newId = `obj_${Math.random().toString(36).substring(2, 7)}`;
            updatedGraph.objects.push({
              id: newId,
              type: ch.property === "material" ? "material" : "object",
              name: ch.object,
              position: [0, 0, 1.5],
              rotation: [0, 0, 0],
              scale: [1, 1, 1],
              material: ch.new || "fabric",
              color: "#ffffff",
              visibility: true,
            });
          } else if (ch.action === "REMOVE" && obj) {
            obj.visibility = false;
          }
        }
      });
    }

    parsedData.updatedWorldGraph = updatedGraph;
    return NextResponse.json(parsedData);
  } catch (error: any) {
    console.error("API Error in /api/planner:", error);
    return NextResponse.json(
      { error: error.message || "Internal Server Error" },
      { status: 500 }
    );
  }
}
