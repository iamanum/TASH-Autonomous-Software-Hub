import os
from dotenv import load_dotenv
import google.generativeai as genai

# 1. Load Environment Variables
load_dotenv()
api_key = os.getenv("GEMINI_API_KEY")

print("\n--- 🔍 DEBUGGING API KEY & MODELS ---")

# 2. Check Key Presence
if not api_key:
    print("❌ ERROR: API Key NOT found in .env file!")
    exit()

# Key ke last 4 digits (Verification ke liye)
print(f"🔑 Key Loaded: ******{api_key[-4:]}") 

# 3. Configure & Test
try:
    genai.configure(api_key=api_key)
    print("\n📡 Connecting to Google servers...")
    
    available_models = []
    for m in genai.list_models():
        if 'generateContent' in m.supported_generation_methods:
            available_models.append(m.name)
    
    if not available_models:
        print("\n⚠️ WARNING: Key valid, but NO models available. (Billing/Region Issue?)")
    else:
        print(f"\n🎉 SUCCESS! {len(available_models)} models found.")
        print("------------------------------------------------")
        
        # Check specifically for Flash versions
        flash_found = False
        for m in available_models:
            if 'flash' in m:
                print(f"✅ FOUND: {m}")
                flash_found = True
        
        if not flash_found:
            print("🔴 WARNING: 'Flash' model NOT found in your list.")
            print("👉 Available models:", available_models)
        else:
            print("\n✅ System is READY for Vibe Coding.")

except Exception as e:
    print(f"\n❌ CRITICAL ERROR: {e}")
    print("👉 Possible Causes: Invalid Key, No Internet, or API not enabled.")