import os
import json
import google.generativeai as genai # <-- FIX: Missing Import Added
from schemas import ArchitectureOutput

# Configure Gemini
api_key = os.getenv("GEMINI_API_KEY")
if api_key:
    genai.configure(api_key=api_key)

async def design_architecture(prd_data: dict) -> dict:
    print(f"🏗️ [ARCHITECT] Designing system for: {prd_data.get('project_name', 'Unknown Project')}")
    
    # Using the highest stable model confirmed: Gemini 2.0 Flash (with fallbacks)
    models = ['gemini-2.0-flash', 'gemini-1.5-flash-latest', 'gemini-pro'] 
    
    prompt = f"""
    Act as a Chief Software Architect.
    
    Review this Product Requirement Document (PRD):
    {json.dumps(prd_data)}

    Design a robust file structure for this project using Next.js 14 (App Router) and Tailwind CSS.
    List ONLY the critical files needed to make a "Vibe Coding" demo work. 
    Focus on components, pages, and utility files.

    Return the output strictly as a JSON object matching this schema:
    {{
      "folder_structure": [
         {{ "filename": "page.tsx", "filepath": "app/", "description": "Main landing page" }},
         {{ "filename": "globals.css", "filepath": "app/", "description": "Global styles" }},
         {{ "filename": "TaskItem.tsx", "filepath": "components/", "description": "Reusable component for task display" }}
      ],
      "build_steps": ["npm install", "npm run dev"]
    }}
    """

    for m in models:
        try:
            model = genai.GenerativeModel(m, generation_config={"response_mime_type": "application/json"})
            response = await model.generate_content_async(prompt)
            return json.loads(response.text)
        except Exception as e:
            print(f"⚠️ Architect Model {m} failed, trying next... ({e})")
            continue
    
    print("❌ [ARCHITECT]: All models failed. Returning empty blueprint.")
    return {"folder_structure": [], "build_steps": []}