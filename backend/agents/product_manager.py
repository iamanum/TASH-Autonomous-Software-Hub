import os
import json
import google.generativeai as genai
from schemas import PRDOutput, QuestionList, QuestionItem 

# Configure Gemini
api_key = os.getenv("GEMINI_API_KEY")
if api_key:
    genai.configure(api_key=api_key)

# --- FUNCTION 1: BRAINSTORMING (Sawal + Suggestion) ---
async def generate_clarification_questions(user_idea: str) -> dict:
    print(f"🕵️ [PM AGENT] Brainstorming: {user_idea}")
    
    # FIX: Using the highest stable model confirmed (Gemini 2.0 Flash)
    model = genai.GenerativeModel(
        'gemini-2.0-flash',
        generation_config={"response_mime_type": "application/json"}
    )

    prompt = f"""
    You are a Senior Product Manager. The client wants: "{user_idea}".
    
    Generate 3 clarification questions to refine the requirements. 
    For EACH question, provide a professional "Suggestion" or "Recommendation" based on current 2025 tech trends.
    The questions MUST focus on the CORE BUSINESS MODEL, unique domain logistics (e.g., delivery, payment, content structure).

    Output JSON:
    {{
      "questions": [
        {{ "text": "...", "suggestion": "..." }}
      ]
    }}
    """

    try:
        response = await model.generate_content_async(prompt)
        return json.loads(response.text)
    except Exception as e:
        print(f"❌ [PM BRAINSTORM ERROR]: {e}")
        # Fallback Data
        return {
            "questions": [
                {"text": "What is the preferred color theme?", "suggestion": "Dark Mode is trending."},
                {"text": "Who is the primary target audience?", "suggestion": "Gen-Z prefers gamified elements."},
                {"text": "Do you need mobile or web?", "suggestion": "Mobile First approach is recommended."}
            ]
        }

# --- FUNCTION 2: ANALYZE IDEA (PRD Generator) ---
async def analyze_idea(user_idea: str) -> dict:
    print(f"🕵️ [PM AGENT] Analyzing Final Requirements...")
    
    # FIX: Using the highest stable model confirmed (Gemini 2.0 Flash)
    model = genai.GenerativeModel(
        'gemini-2.0-flash', 
        generation_config={"response_mime_type": "application/json"}
    )

    prompt = f"""
    Act as an Elite Product Manager.
    Goal: Create a Product Requirement Document (PRD).
    Context: "{user_idea}"

    IMPORTANT: KEEP THE RESPONSE CONCISE. Do not use extra formatting or long descriptions.

    Return JSON matching this schema:
    {{
        "project_name": "Create a cool name",
        "tagline": "A short marketing hook",
        "problem_statement": "The core issue",
        "target_audience": "The user",
        "core_features": ["Feature 1", "Feature 2", "Feature 3"],
        "tech_stack_suggestion": "Recommended tools (e.g. Next.js, Python)",
        "vibe_analysis": "Design mood (e.g. Cyberpunk, Minimal)"
    }}
    """

    # --- CRITICAL DEBUG BLOCK ---
    raw_json = "" # Initialize raw_json
    try:
        response = await model.generate_content_async(prompt)
        raw_json = response.text 
        
        # Validation attempt
        result = json.loads(raw_json) 
        
        validated_prd = PRDOutput(**result)
        return validated_prd.model_dump()
        
    except Exception as e:
        print(f"❌ [PM ANALYZE CRASHED]: {e}")
        # CRITICAL DEBUG: Print the raw AI Response to find the error
        print(f"DEBUG: Raw AI Response that caused crash:\n{raw_json[:500]}...") 
        
        # Fallback Data (The "Project Alpha" response)
        return {
            "project_name": "Project Alpha (Error Mode)",
            "tagline": "AI connection failed, using fallback.",
            "problem_statement": "The AI model could not generate the PRD.",
            "target_audience": "Developers",
            "core_features": ["Retry Logic", "Check API Key"],
            "tech_stack_suggestion": "Python/Next.js",
            "vibe_analysis": "System Glitch"
        }