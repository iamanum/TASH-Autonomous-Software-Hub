import os
import uvicorn
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from dotenv import load_dotenv
import google.generativeai as genai

# --- IMPORTS ---
from schemas import ProjectRequest
from agents.product_manager import analyze_idea, generate_clarification_questions
from agents.architect import design_architecture 
from agents.coder import generate_code 
from agents.reviewer import review_code
# -------------------

load_dotenv()

# Setup Gemini
api_key = os.getenv("GEMINI_API_KEY")
if api_key:
    genai.configure(api_key=api_key)

app = FastAPI(title="T.A.S.H. Backend")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.get("/")
def health_check():
    return {"status": "online", "system": "T.A.S.H. Vibe Engine"}

# --- ROUTE 1: BRAINSTORM ---
@app.post("/api/brainstorm")
async def run_brainstorm(request: ProjectRequest):
    if not request.idea:
        raise HTTPException(status_code=400, detail="Idea cannot be empty")
    return await generate_clarification_questions(request.idea)

# --- ROUTE 2: ANALYZE ---
@app.post("/api/analyze")
async def run_analysis(request: ProjectRequest):
    if not request.idea:
        raise HTTPException(status_code=400, detail="Idea cannot be empty")
    return await analyze_idea(request.idea)

# --- ROUTE 3: ARCHITECT ---
@app.post("/api/architect")
async def run_architect(prd: dict):
    return await design_architecture(prd)

# --- ROUTE 4: CODER ---
@app.post("/api/code")
async def run_coder(request: dict):
    filename = request.get("filename")
    stack = request.get("tech_stack_suggestion", "Next.js") 
    details = request.get("project_name", "App")
    return await generate_code(filename, stack, details)

if __name__ == "__main__":
    uvicorn.run("main:app", host="127.0.0.1", port=8000, reload=True)

    # --- ROUTE 5: REVIEWER (NEW) ---
@app.post("/api/review")
async def run_reviewer(request: dict):
    """
    Input: { "code": "...", "filename": "..." }
    Output: Review Status JSON
    """
    code = request.get("code")
    filename = request.get("filename")
    
    if not code:
        raise HTTPException(status_code=400, detail="Code snippet missing")

    return await review_code(code, filename)