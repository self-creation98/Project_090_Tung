import httpx
import sys
import json

# Fix Windows encoding issue
if sys.platform == "win32":
    sys.stdout.reconfigure(encoding="utf-8")

BASE_URL = "http://localhost:8000"
EMAIL = "phamthanhtung251098@gmail.com"

def main():
    print("1. Logging in...")
    try:
        resp = httpx.post(f"{BASE_URL}/api/auth/login", data={"username": EMAIL, "password": "newpassword123"})
        if resp.status_code != 200:
            resp = httpx.post(f"{BASE_URL}/api/auth/login", data={"username": EMAIL, "password": "123456"})
    except Exception as e:
        print("Error connecting:", e)
        sys.exit(1)
        
    if resp.status_code != 200:
        print("Login failed!", resp.text)
        sys.exit(1)
        
    token = resp.json()["access_token"]
    user_info = resp.json()["user"]
    emp_id = user_info["id"]
    print(f"Logged in successfully. ID: {emp_id}")
    
    print("\n2. Generating checklist via POST /api/checklist/generate ...")
    print("This will call OpenAI (gpt-4o-mini). Please wait...")
    headers = {"Authorization": f"Bearer {token}"}
    payload = {"employee_id": emp_id}
    
    import time
    start = time.time()
    
    # Increase timeout for LLM calls
    resp = httpx.post(f"{BASE_URL}/api/checklist/generate", json=payload, headers=headers, timeout=120.0)
    
    duration = time.time() - start
    print(f"\nStatus: {resp.status_code}")
    print(f"Time taken: {duration:.2f} seconds")
    
    try:
        print("\nResponse:")
        print(json.dumps(resp.json(), indent=2, ensure_ascii=False))
    except:
        print("\nRaw Response:")
        print(resp.text)
        
if __name__ == "__main__":
    main()
