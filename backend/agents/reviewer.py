import os
import json
import google.generativeai as genai

# Configure Gemini
api_key = os.getenv("GEMINI_API_KEY")
if api_key:
    genai.configure(api_key=api_key)

async def review_code(code_snippet: str, filename: str) -> dict:
    print(f"🐛 [REVIEWER] Checking syntax for: {filename}")
    
    model = genai.GenerativeModel(
        'gemini-2.0-flash',
        generation_config={"response_mime_type": "application/json"}
    )

    prompt = f"""
    You are a meticulous QA/Reviewer Agent.
    Your task is to analyze the following code snippet for quality and potential bugs.
    
    File: {filename}
    
    Code Snippet:
    {code_snippet}
    
    Specifically, check the code's compliance with modern standards. 
    
    Return your findings in a structured JSON format:
    {{
      "status": "PASS" or "FAIL",
      "summary": "Short verdict on code quality.",
      "critical_issues": [
        {{"line": 40, "issue": "Missing key prop in list rendering."}}
      ]
    }}
    """

    try:
        response = await model.generate_content_async(prompt)
        return json.loads(response.text)
    except Exception as e:
        print(f"❌ [REVIEWER ERROR]: {e}")
        return {"status": "FAIL", "summary": "Review system failure.", "critical_issues": []}