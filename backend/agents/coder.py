import os
import json
import google.generativeai as genai

# Configure Gemini
api_key = os.getenv("GEMINI_API_KEY")
if api_key:
    genai.configure(api_key=api_key)

async def generate_code(filename: str, tech_stack: str, project_details: str) -> dict:
    print(f"💻 [CODER] Writing code for: {filename}")
    
    model = genai.GenerativeModel(
        'gemini-2.0-flash',
        generation_config={"response_mime_type": "application/json"}
    )

    # --- FINAL PROMPT ---
    prompt = f"""
    You are an expert Next.js/Tailwind Developer.
    Task: Write the COMPLETE code for the file: "{filename}".
    
    Project Context: {project_details}. (This is the original idea: Food Delivery App)
    
    If the file is 'page.tsx', create a clean, responsive landing page for a Food Delivery App. 
    Use Tailwind CSS. The design VIBE must be modern, dark-themed, and highly professional.
    
    Return strictly JSON format: {{ "code": " ... full code string here ... " }}
    """

    try:
        response = await model.generate_content_async(prompt)
        return json.loads(response.text)
    except Exception as e:
        print(f"❌ [CODER ERROR]: {e}")
        return {"code": "// Error generating code. Check logs."}