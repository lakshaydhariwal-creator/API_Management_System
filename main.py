from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
import uuid

app = FastAPI()

# ✅ Enable CORS (VERY IMPORTANT)
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# ---------------- STORAGE ----------------
users = {}
api_keys = {}
data_store = {}

COST_PER_USE = 1.25

# ---------------- MODELS ----------------
class User(BaseModel):
    email: str
    password: str

class APIData(BaseModel):
    value: str

# ---------------- AUTH ----------------
@app.post("/signup")
def signup(user: User):
    if user.email in users:
        raise HTTPException(400, "User already exists")

    users[user.email] = user.password
    return {"msg": "Signup successful"}


@app.post("/login")
def login(user: User):
    if users.get(user.email) != user.password:
        raise HTTPException(400, "Invalid credentials")

    return {"msg": "Login successful"}


# ---------------- API KEY ----------------
@app.post("/generate-api-key")
def generate_key(email: str):
    key = str(uuid.uuid4())

    api_keys[key] = {
        "user": email,
        "usage": 0,
        "cost": 0,
        "active": True
    }

    return {"api_key": key}


# ---------------- DATA ----------------
@app.post("/use-api")
def use_api(key: str, data: APIData):
    if key not in api_keys or not api_keys[key]["active"]:
        raise HTTPException(403, "Invalid API Key")

    api_keys[key]["usage"] += 1
    api_keys[key]["cost"] += COST_PER_USE

    data_store[key] = data.value

    return {"msg": "Data stored", "usage": api_keys[key]["usage"]}


# ---------------- GET DASHBOARD ----------------
@app.get("/dashboard")
def dashboard(email: str):
    user_keys = [
        {"key": k, **v}
        for k, v in api_keys.items()
        if v["user"] == email
    ]

    total_usage = sum(k["usage"] for k in user_keys)
    total_cost = sum(k["cost"] for k in user_keys)

    return {
        "keys": user_keys,
        "usage": total_usage,
        "cost": total_cost
    }


# ---------------- DELETE / REVOKE ----------------
@app.delete("/delete-key")
def delete_key(key: str):
    if key in api_keys:
        del api_keys[key]
    return {"msg": "Deleted"}


@app.post("/revoke-key")
def revoke_key(key: str):
    if key in api_keys:
        api_keys[key]["active"] = False
    return {"msg": "Revoked"}