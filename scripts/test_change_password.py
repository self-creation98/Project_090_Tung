import httpx
import time
import sys

BASE_URL = "http://localhost:8000"
EMAIL = "phamthanhtung251098@gmail.com"
OLD_PASSWORD = "123456"
NEW_PASSWORD = "newpassword123"

def main():
    global OLD_PASSWORD, NEW_PASSWORD
    print("1. Logging in...")
    try:
        resp = httpx.post(f"{BASE_URL}/api/auth/login", data={"username": EMAIL, "password": OLD_PASSWORD})
    except Exception as e:
        print("Could not connect to server:", e)
        sys.exit(1)

    if resp.status_code != 200:
        print("Login failed! Status:", resp.status_code, resp.text)
        resp = httpx.post(f"{BASE_URL}/api/auth/login", data={"username": EMAIL, "password": NEW_PASSWORD})
        if resp.status_code != 200:
            sys.exit(1)
        else:
            print("Logged in with NEW password. The password was already changed.")
            OLD_PASSWORD, NEW_PASSWORD = NEW_PASSWORD, OLD_PASSWORD

    token = resp.json()["access_token"]
    print("Login success. Token:", token[:20], "...")

    print("2. Changing password...")
    headers = {"Authorization": f"Bearer {token}"}
    payload = {"old_password": OLD_PASSWORD, "new_password": NEW_PASSWORD}
    resp = httpx.post(f"{BASE_URL}/api/auth/change-password", json=payload, headers=headers)
    
    if resp.status_code != 200:
        print("Change password failed! Status:", resp.status_code, resp.text)
        sys.exit(1)
    
    print("Change password success! Response:", resp.json())
    
    print("3. Verifying new password by logging in again...")
    resp = httpx.post(f"{BASE_URL}/api/auth/login", data={"username": EMAIL, "password": NEW_PASSWORD})
    if resp.status_code != 200:
        print("Verification failed! Status:", resp.status_code, resp.text)
        sys.exit(1)
    
    print("Verification success! New password works.")

if __name__ == "__main__":
    main()
