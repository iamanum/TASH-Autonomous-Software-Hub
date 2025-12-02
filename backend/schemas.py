from pydantic import BaseModel, Field
from typing import List

# Yeh wo data hai jo Frontend se aayega
class ProjectRequest(BaseModel):
    idea: str

# Yeh wo data hai jo Agent A (PM) wapas karega
class PRDOutput(BaseModel):
    project_name: str = Field(description="A catchy, futuristic name for the project")
    tagline: str = Field(description="A short, punchy tagline")
    problem_statement: str = Field(description="What specific problem is this solving?")
    target_audience: str = Field(description="Who are the primary users?")
    core_features: List[str] = Field(description="List of 3-5 MVP features")
    tech_stack_suggestion: str = Field(description="Suggested tech stack (e.g., Next.js, Python)")
    vibe_analysis: str = Field(description="The visual mood (e.g., Cyberpunk, Minimalist, Corporate)")

    # --- ARCHITECT AGENT SCHEMAS ---

class FileStructure(BaseModel):
    filename: str = Field(description="Name of the file (e.g., package.json)")
    filepath: str = Field(description="Path to file (e.g., frontend/src/app/)")
    description: str = Field(description="What this file does")

class ArchitectureOutput(BaseModel):
    folder_structure: List[FileStructure] = Field(description="List of all files needed")
    build_steps: List[str] = Field(description="Steps to run the project (e.g., npm install)")
    
    # --- QUESTION SCHEMA UPDATE ---
class QuestionItem(BaseModel):
    text: str = Field(description="The question itself")
    suggestion: str = Field(description="AI's recommendation based on trends")

class QuestionList(BaseModel):
    questions: List[QuestionItem] = Field(description="List of 3 questions with suggestions")