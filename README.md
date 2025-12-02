🤖 T.A.S.H. | The Autonomous Software Hub v2.0
Tagline: Orchestrating Intelligence: The Pinnacle of Vibe Coding.

✨ Project Overview
T.A.S.H. (The Autonomous Software Hub) is a cutting-edge Multi-Agent System that redefines the software development pipeline. It is powered by Gemini 2.0 Flash and allows a user (The CEO) to issue a single natural language command. The system then autonomously plans, designs, codes, and reviews the application blueprint without human intervention.

This project showcases the highest level of Vibe Coding by demonstrating complex Agentic Workflow and Modular Programming in a production-style environment.

🧠 Autonomous Agent Workflow
The system is built on a serial chain of highly specialized agents, each communicating the structured output (JSON) to the next stage.

1. 🕵️ PM Agent (Product Manager & Consultant)
Role: Idea Analysis, Requirements Gathering.

Key Output: Generates Domain-Specific Clarification Questions and Trend-based Recommendations for the user.

2. 🏗️ Architect Agent
Role: System Designer.

Key Output: Creates the File Structure Blueprint (e.g., page.tsx, components/) based on the final PRD.

3. 💻 Coder Agent
Role: Code Generation.

Key Output: Writes the Full, Functional Next.js/Tailwind CSS Code for the key files in the blueprint.

4. 🐛 Reviewer Agent
Role: Quality Assurance (QA).

Key Output: Conducts a final review of the generated code for syntax, style, aur potential bugs, issuing a PASS/FAIL verdict.

💻 Tech Stack & Compliance
This application is built with a modern, high-performance stack, fulfilling all hackathon requirements:

AI Engine: Google Gemini API (2.0 Flash) (Used for all reasoning and generation tasks).

Backend (The Agents): Python 3.11, FastAPI (for Asynchronous API Routing).

Frontend (The UI): Next.js 14, Tailwind CSS, Framer Motion (for Real-time UI).

Development Compliance: Developed using the Antigravity IDE and adhering to Google AI Studio prompt standards.

🌐 Local Setup Instructions
Step 1: Clone Repository
Clone the project and navigate to the root directory:

Bash

git clone https://github.com/iamanum/TASH-Autonomous-Software-Hub.git
cd TASH-Autonomous-Software-Hub
Step 2: Backend Setup (FastAPI)
backend/ folder mein jayein:

Bash

cd backend
Virtual environment banaein aur activate karein:

Bash

python -m venv venv
venv\Scripts\activate  # Windows
# source venv/bin/activate # macOS/Linux
Dependencies install karein:

Bash

pip install -r requirements.txt
Ek .env file banaein aur apni Gemini API Key daalein:

# backend/.env
GEMINI_API_KEY="YOUR_API_KEY_HERE"
Backend server chalu karein (Runs on port 8000):

Bash

python main.py
Step 3: Frontend Setup (Next.js)
Doosra terminal open karein aur frontend/ folder mein jayein:

Bash

cd frontend
Node dependencies install karein:

Bash

npm install
Frontend server chalu karein (Runs on port 3000/3001):

Bash

npm run dev
Open your browser to http://localhost:3000 (or 3001) to begin the autonomous build sequence!
