from fastapi import FastAPI, APIRouter, HTTPException, Depends, status
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
import os
import logging
from pathlib import Path
from pydantic import BaseModel, Field, EmailStr
from typing import List, Optional, Dict, Any
import uuid
from datetime import datetime, timedelta
import jwt
import bcrypt
from bson import ObjectId

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

# MongoDB connection
mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ.get('DB_NAME', 'reading_tutor')]

# JWT Configuration
SECRET_KEY = os.environ.get('SECRET_KEY', 'reading-tutor-secret-key-2024')
ALGORITHM = "HS256"
ACCESS_TOKEN_EXPIRE_DAYS = 30

# Emergent LLM Key
EMERGENT_LLM_KEY = os.environ.get('EMERGENT_LLM_KEY', '')

app = FastAPI(title="FluentRead - AI Reading Tutor")
api_router = APIRouter(prefix="/api")
security = HTTPBearer()

# Configure logging
logging.basicConfig(level=logging.INFO, format='%(asctime)s - %(name)s - %(levelname)s - %(message)s')
logger = logging.getLogger(__name__)

# ==================== MODELS ====================

class UserCreate(BaseModel):
    email: EmailStr
    password: str
    name: str
    role: str = "student"  # student, parent, teacher
    
class UserLogin(BaseModel):
    email: EmailStr
    password: str

class StudentProfile(BaseModel):
    grade_level: int = 1
    age: int = 6
    reading_level: str = "beginner"  # beginner, intermediate, advanced
    learning_goals: List[str] = []

class UserResponse(BaseModel):
    id: str
    email: str
    name: str
    role: str
    profile: Optional[Dict] = None
    created_at: datetime

class TokenResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"
    user: UserResponse

class PassageCreate(BaseModel):
    title: str
    content: str
    grade_level: int
    reading_level: str
    lexile_level: int = 0
    genre: str = "fiction"
    theme: str = "general"
    word_count: int = 0
    estimated_time_minutes: int = 5
    vocabulary_words: List[str] = []

class PassageResponse(BaseModel):
    id: str
    title: str
    content: str
    grade_level: int
    reading_level: str
    lexile_level: int
    genre: str
    theme: str
    word_count: int
    estimated_time_minutes: int
    vocabulary_words: List[str]
    created_at: datetime

class ReadingError(BaseModel):
    word_index: int
    expected_word: str
    spoken_word: str
    error_type: str  # substitution, omission, insertion, hesitation, repetition

class ReadingSessionCreate(BaseModel):
    passage_id: str
    spoken_text: str
    reading_errors: List[ReadingError] = []
    words_correct: int = 0
    total_words: int = 0
    duration_seconds: int = 0

class ReadingSessionResponse(BaseModel):
    id: str
    user_id: str
    passage_id: str
    spoken_text: str
    reading_errors: List[Dict]
    words_correct: int
    total_words: int
    duration_seconds: int
    wcpm: float
    accuracy_rate: float
    fluency_score: float
    completed_at: datetime

class ComprehensionAnswer(BaseModel):
    question_id: str
    answer: str

class ComprehensionSubmit(BaseModel):
    session_id: str
    answers: List[ComprehensionAnswer]

class ProgressResponse(BaseModel):
    total_sessions: int
    total_minutes: int
    passages_completed: int
    average_wcpm: float
    average_accuracy: float
    average_fluency: float
    current_streak: int
    badges: List[str]
    reading_level: str

class VocabularyRequest(BaseModel):
    word: str
    context: Optional[str] = None

class AITutorRequest(BaseModel):
    message: str
    context: Optional[str] = None
    passage_id: Optional[str] = None

# ==================== HELPER FUNCTIONS ====================

def hash_password(password: str) -> str:
    return bcrypt.hashpw(password.encode('utf-8'), bcrypt.gensalt()).decode('utf-8')

def verify_password(password: str, hashed: str) -> bool:
    return bcrypt.checkpw(password.encode('utf-8'), hashed.encode('utf-8'))

def create_token(user_id: str, email: str, role: str) -> str:
    expires = datetime.utcnow() + timedelta(days=ACCESS_TOKEN_EXPIRE_DAYS)
    payload = {"sub": user_id, "email": email, "role": role, "exp": expires}
    return jwt.encode(payload, SECRET_KEY, algorithm=ALGORITHM)

async def get_current_user(credentials: HTTPAuthorizationCredentials = Depends(security)):
    try:
        payload = jwt.decode(credentials.credentials, SECRET_KEY, algorithms=[ALGORITHM])
        user_id = payload.get("sub")
        if not user_id:
            raise HTTPException(status_code=401, detail="Invalid token")
        user = await db.users.find_one({"_id": ObjectId(user_id)})
        if not user:
            raise HTTPException(status_code=401, detail="User not found")
        return user
    except jwt.ExpiredSignatureError:
        raise HTTPException(status_code=401, detail="Token expired")
    except Exception as e:
        raise HTTPException(status_code=401, detail=f"Invalid token: {str(e)}")

def calculate_fluency_score(wcpm: float, accuracy: float, grade_level: int) -> float:
    """Calculate fluency score based on WCPM, accuracy, and grade level benchmarks"""
    # Grade level WCPM benchmarks (spring targets)
    benchmarks = {1: 60, 2: 90, 3: 110, 4: 118, 5: 127, 6: 140, 7: 150, 8: 160}
    target = benchmarks.get(grade_level, 100)
    wcpm_score = min((wcpm / target) * 50, 50)  # Max 50 points
    accuracy_score = accuracy * 50  # Max 50 points
    return round(wcpm_score + accuracy_score, 1)

# ==================== AUTH ENDPOINTS ====================

@api_router.post("/auth/register", response_model=TokenResponse)
async def register(user_data: UserCreate):
    existing = await db.users.find_one({"email": user_data.email})
    if existing:
        raise HTTPException(status_code=400, detail="Email already registered")
    
    user_doc = {
        "email": user_data.email,
        "password": hash_password(user_data.password),
        "name": user_data.name,
        "role": user_data.role,
        "profile": {},
        "created_at": datetime.utcnow(),
        "updated_at": datetime.utcnow()
    }
    result = await db.users.insert_one(user_doc)
    user_id = str(result.inserted_id)
    
    token = create_token(user_id, user_data.email, user_data.role)
    return TokenResponse(
        access_token=token,
        user=UserResponse(
            id=user_id,
            email=user_data.email,
            name=user_data.name,
            role=user_data.role,
            profile={},
            created_at=user_doc["created_at"]
        )
    )

@api_router.post("/auth/login", response_model=TokenResponse)
async def login(credentials: UserLogin):
    user = await db.users.find_one({"email": credentials.email})
    if not user or not verify_password(credentials.password, user["password"]):
        raise HTTPException(status_code=401, detail="Invalid email or password")
    
    user_id = str(user["_id"])
    token = create_token(user_id, user["email"], user["role"])
    return TokenResponse(
        access_token=token,
        user=UserResponse(
            id=user_id,
            email=user["email"],
            name=user["name"],
            role=user["role"],
            profile=user.get("profile", {}),
            created_at=user["created_at"]
        )
    )

@api_router.get("/auth/me", response_model=UserResponse)
async def get_me(user=Depends(get_current_user)):
    return UserResponse(
        id=str(user["_id"]),
        email=user["email"],
        name=user["name"],
        role=user["role"],
        profile=user.get("profile", {}),
        created_at=user["created_at"]
    )

@api_router.put("/auth/profile")
async def update_profile(profile: StudentProfile, user=Depends(get_current_user)):
    await db.users.update_one(
        {"_id": user["_id"]},
        {"$set": {"profile": profile.dict(), "updated_at": datetime.utcnow()}}
    )
    return {"message": "Profile updated successfully"}

# ==================== PASSAGES ENDPOINTS ====================

@api_router.get("/passages", response_model=List[PassageResponse])
async def get_passages(
    grade_level: Optional[int] = None,
    reading_level: Optional[str] = None,
    genre: Optional[str] = None,
    user=Depends(get_current_user)
):
    query = {}
    if grade_level:
        query["grade_level"] = grade_level
    if reading_level:
        query["reading_level"] = reading_level
    if genre:
        query["genre"] = genre
    
    passages = await db.passages.find(query).to_list(100)
    return [PassageResponse(
        id=str(p["_id"]),
        title=p["title"],
        content=p["content"],
        grade_level=p["grade_level"],
        reading_level=p["reading_level"],
        lexile_level=p.get("lexile_level", 0),
        genre=p.get("genre", "fiction"),
        theme=p.get("theme", "general"),
        word_count=p.get("word_count", len(p["content"].split())),
        estimated_time_minutes=p.get("estimated_time_minutes", 5),
        vocabulary_words=p.get("vocabulary_words", []),
        created_at=p.get("created_at", datetime.utcnow())
    ) for p in passages]

@api_router.get("/passages/{passage_id}", response_model=PassageResponse)
async def get_passage(passage_id: str, user=Depends(get_current_user)):
    try:
        oid = ObjectId(passage_id)
    except Exception:
        raise HTTPException(status_code=400, detail="Invalid passage ID")
    passage = await db.passages.find_one({"_id": oid})
    if not passage:
        raise HTTPException(status_code=404, detail="Passage not found")
    return PassageResponse(
        id=str(passage["_id"]),
        title=passage["title"],
        content=passage["content"],
        grade_level=passage["grade_level"],
        reading_level=passage["reading_level"],
        lexile_level=passage.get("lexile_level", 0),
        genre=passage.get("genre", "fiction"),
        theme=passage.get("theme", "general"),
        word_count=passage.get("word_count", len(passage["content"].split())),
        estimated_time_minutes=passage.get("estimated_time_minutes", 5),
        vocabulary_words=passage.get("vocabulary_words", []),
        created_at=passage.get("created_at", datetime.utcnow())
    )

@api_router.post("/passages", response_model=PassageResponse)
async def create_passage(passage: PassageCreate, user=Depends(get_current_user)):
    if user["role"] not in ["teacher", "admin"]:
        logger.warning(f"Unauthorized passage creation attempt by user {user['_id']} with role {user['role']}")
        raise HTTPException(status_code=403, detail="Only teachers can create passages")
    
    passage_doc = passage.dict()
    passage_doc["word_count"] = len(passage.content.split())
    passage_doc["created_at"] = datetime.utcnow()
    passage_doc["created_by"] = str(user["_id"])
    
    result = await db.passages.insert_one(passage_doc)
    passage_doc["_id"] = result.inserted_id
    
    return PassageResponse(
        id=str(result.inserted_id),
        **{k: v for k, v in passage_doc.items() if k not in ["_id", "created_by"]}
    )

# ==================== READING SESSION ENDPOINTS ====================

@api_router.post("/sessions", response_model=ReadingSessionResponse)
async def create_reading_session(session: ReadingSessionCreate, user=Depends(get_current_user)):
    try:
        passage_oid = ObjectId(session.passage_id)
    except Exception:
        raise HTTPException(status_code=400, detail="Invalid passage ID")
    passage = await db.passages.find_one({"_id": passage_oid})
    if not passage:
        raise HTTPException(status_code=404, detail="Passage not found")
    
    # Calculate metrics
    wcpm = (session.words_correct / max(session.duration_seconds, 1)) * 60 if session.duration_seconds > 0 else 0
    accuracy_rate = session.words_correct / max(session.total_words, 1)
    grade_level = user.get("profile", {}).get("grade_level", passage.get("grade_level", 1))
    fluency_score = calculate_fluency_score(wcpm, accuracy_rate, grade_level)
    
    session_doc = {
        "user_id": str(user["_id"]),
        "passage_id": session.passage_id,
        "spoken_text": session.spoken_text,
        "reading_errors": [e.dict() for e in session.reading_errors],
        "words_correct": session.words_correct,
        "total_words": session.total_words,
        "duration_seconds": session.duration_seconds,
        "wcpm": round(wcpm, 1),
        "accuracy_rate": round(accuracy_rate * 100, 1),
        "fluency_score": fluency_score,
        "completed_at": datetime.utcnow()
    }
    
    result = await db.sessions.insert_one(session_doc)
    
    # Update user stats
    await update_user_stats(str(user["_id"]))
    
    return ReadingSessionResponse(
        id=str(result.inserted_id),
        **session_doc
    )

@api_router.get("/sessions", response_model=List[ReadingSessionResponse])
async def get_sessions(limit: int = 20, user=Depends(get_current_user)):
    sessions = await db.sessions.find(
        {"user_id": str(user["_id"])}
    ).sort("completed_at", -1).limit(limit).to_list(limit)
    
    return [ReadingSessionResponse(
        id=str(s["_id"]),
        user_id=s["user_id"],
        passage_id=s["passage_id"],
        spoken_text=s.get("spoken_text", ""),
        reading_errors=s.get("reading_errors", []),
        words_correct=s.get("words_correct", 0),
        total_words=s.get("total_words", 0),
        duration_seconds=s.get("duration_seconds", 0),
        wcpm=s.get("wcpm", 0),
        accuracy_rate=s.get("accuracy_rate", 0),
        fluency_score=s.get("fluency_score", 0),
        completed_at=s.get("completed_at", datetime.utcnow())
    ) for s in sessions]

@api_router.get("/sessions/{session_id}", response_model=ReadingSessionResponse)
async def get_session(session_id: str, user=Depends(get_current_user)):
    try:
        oid = ObjectId(session_id)
    except Exception:
        raise HTTPException(status_code=400, detail="Invalid session ID")
    session = await db.sessions.find_one({"_id": oid})
    if not session:
        raise HTTPException(status_code=404, detail="Session not found")
    if session["user_id"] != str(user["_id"]) and user["role"] not in ["teacher", "admin"]:
        raise HTTPException(status_code=403, detail="Access denied")
    return ReadingSessionResponse(
        id=str(session["_id"]),
        user_id=session["user_id"],
        passage_id=session["passage_id"],
        spoken_text=session.get("spoken_text", ""),
        reading_errors=session.get("reading_errors", []),
        words_correct=session.get("words_correct", 0),
        total_words=session.get("total_words", 0),
        duration_seconds=session.get("duration_seconds", 0),
        wcpm=session.get("wcpm", 0),
        accuracy_rate=session.get("accuracy_rate", 0),
        fluency_score=session.get("fluency_score", 0),
        completed_at=session.get("completed_at", datetime.utcnow())
    )

# ==================== PROGRESS & STATS ====================

async def update_user_stats(user_id: str):
    """Update user's aggregate statistics"""
    pipeline = [
        {"$match": {"user_id": user_id}},
        {"$group": {
            "_id": "$user_id",
            "total_sessions": {"$sum": 1},
            "total_seconds": {"$sum": "$duration_seconds"},
            "avg_wcpm": {"$avg": "$wcpm"},
            "avg_accuracy": {"$avg": "$accuracy_rate"},
            "avg_fluency": {"$avg": "$fluency_score"},
            "passages_completed": {"$addToSet": "$passage_id"}
        }}
    ]
    
    result = await db.sessions.aggregate(pipeline).to_list(1)
    if result:
        stats = result[0]
        await db.user_stats.update_one(
            {"user_id": user_id},
            {"$set": {
                "total_sessions": stats["total_sessions"],
                "total_minutes": stats["total_seconds"] // 60,
                "passages_completed": len(stats["passages_completed"]),
                "average_wcpm": round(stats["avg_wcpm"], 1),
                "average_accuracy": round(stats["avg_accuracy"], 1),
                "average_fluency": round(stats["avg_fluency"], 1),
                "updated_at": datetime.utcnow()
            }},
            upsert=True
        )

@api_router.get("/progress", response_model=ProgressResponse)
async def get_progress(user=Depends(get_current_user)):
    user_id = str(user["_id"])
    stats = await db.user_stats.find_one({"user_id": user_id})
    
    # Calculate streak
    streak = await calculate_streak(user_id)
    
    # Get badges
    badges = await get_badges(user_id, stats)
    
    # Determine reading level based on performance
    reading_level = determine_reading_level(stats)
    
    if stats:
        return ProgressResponse(
            total_sessions=stats.get("total_sessions", 0),
            total_minutes=stats.get("total_minutes", 0),
            passages_completed=stats.get("passages_completed", 0),
            average_wcpm=stats.get("average_wcpm", 0),
            average_accuracy=stats.get("average_accuracy", 0),
            average_fluency=stats.get("average_fluency", 0),
            current_streak=streak,
            badges=badges,
            reading_level=reading_level
        )
    return ProgressResponse(
        total_sessions=0, total_minutes=0, passages_completed=0,
        average_wcpm=0, average_accuracy=0, average_fluency=0,
        current_streak=0, badges=[], reading_level="beginner"
    )

async def calculate_streak(user_id: str) -> int:
    """Calculate current reading streak (optimized - single DB query)"""
    today = datetime.utcnow().date()
    earliest_date = datetime.combine(today - timedelta(days=365), datetime.min.time())
    
    # Fetch all sessions in a single query
    sessions = await db.sessions.find(
        {"user_id": user_id, "completed_at": {"$gte": earliest_date}},
        {"completed_at": 1}
    ).sort("completed_at", -1).to_list(365)
    
    if not sessions:
        return 0
    
    # Build a set of dates that have sessions
    session_dates = set()
    for s in sessions:
        if s.get("completed_at"):
            session_dates.add(s["completed_at"].date())
    
    # Count consecutive days from today (or yesterday if today has no session yet)
    streak = 0
    current_date = today if today in session_dates else today - timedelta(days=1)
    for _ in range(365):
        if current_date in session_dates:
            streak += 1
            current_date -= timedelta(days=1)
        else:
            break

    return streak

async def get_badges(user_id: str, stats: Optional[Dict]) -> List[str]:
    """Get earned badges based on achievements"""
    badges = []
    if not stats:
        return badges
    
    if stats.get("total_sessions", 0) >= 1:
        badges.append("first_read")
    if stats.get("total_sessions", 0) >= 10:
        badges.append("bookworm")
    if stats.get("total_sessions", 0) >= 50:
        badges.append("reading_champion")
    if stats.get("average_accuracy", 0) >= 90:
        badges.append("accuracy_star")
    if stats.get("average_accuracy", 0) >= 95:
        badges.append("perfect_reader")
    if stats.get("passages_completed", 0) >= 5:
        badges.append("explorer")
    if stats.get("passages_completed", 0) >= 20:
        badges.append("adventure_seeker")
    if stats.get("total_minutes", 0) >= 60:
        badges.append("hour_hero")
    if stats.get("average_fluency", 0) >= 80:
        badges.append("fluency_master")
    
    return badges

def determine_reading_level(stats: Optional[Dict]) -> str:
    """Determine reading level based on performance"""
    if not stats:
        return "beginner"
    
    avg_fluency = stats.get("average_fluency", 0)
    avg_accuracy = stats.get("average_accuracy", 0)
    
    if avg_fluency >= 85 and avg_accuracy >= 95:
        return "advanced"
    elif avg_fluency >= 65 and avg_accuracy >= 85:
        return "intermediate"
    return "beginner"

# ==================== AI FEATURES ====================

def generate_questions_from_passage(passage: dict) -> list:
    """Generate passage-specific comprehension questions without an LLM."""
    title = passage.get("title", "this passage")
    content = passage.get("content", "")
    vocab = passage.get("vocabulary_words", [])
    theme = passage.get("theme", "general")
    genre = passage.get("genre", "fiction")

    # First sentence for context
    sentences = [s.strip() for s in content.split(".") if s.strip()]
    first_sentence = sentences[0] if sentences else content[:60]

    # Theme-specific multiple-choice options (first option is always correct)
    theme_options = {
        "animals":   ["animals and pets",    "cooking recipes",      "space exploration",  "ancient history"],
        "nature":    ["plants and nature",   "video games",          "ancient history",    "cooking"],
        "kindness":  ["helping others",      "sports rules",         "multiplication",     "geography"],
        "science":   ["science and nature",  "fairy tales",          "music lyrics",       "sports scores"],
        "courage":   ["being brave",         "cooking recipes",      "counting numbers",   "weather reports"],
        "adventure": ["exciting adventures", "cooking recipes",      "math homework",      "weather reports"],
        "general":   ["an interesting story","a shopping list",      "a math problem",     "a weather report"],
    }
    opts = theme_options.get(theme, theme_options["general"])

    questions = [
        {
            "id": "q1",
            "type": "multiple_choice",
            "question": f"What is '{title}' mainly about?",
            "options": opts,
            "correct": opts[0],
        }
    ]

    # Vocabulary question if vocab words exist
    if vocab:
        questions.append({
            "id": "q2",
            "type": "short_answer",
            "question": f"The word '{vocab[0]}' appears in the story. What do you think it means?",
        })
    else:
        questions.append({
            "id": "q2",
            "type": "short_answer",
            "question": f"The story begins: '{first_sentence}.' What do you think will happen next?",
        })

    # Reflection question based on genre
    if genre == "fiction":
        questions.append({
            "id": "q3",
            "type": "short_answer",
            "question": "What lesson did you learn from this story?",
        })
    else:
        questions.append({
            "id": "q3",
            "type": "short_answer",
            "question": "What is the most interesting fact you learned from this passage?",
        })

    return questions


@api_router.post("/ai/comprehension-questions")
async def generate_comprehension_questions(passage_id: str, user=Depends(get_current_user)):
    """Generate comprehension questions for a passage using AI"""
    try:
        oid = ObjectId(passage_id)
    except Exception:
        raise HTTPException(status_code=400, detail="Invalid passage ID")
    passage = await db.passages.find_one({"_id": oid})
    if not passage:
        raise HTTPException(status_code=404, detail="Passage not found")
    
    if not EMERGENT_LLM_KEY:
        return {"questions": generate_questions_from_passage(passage)}
    
    try:
        from emergentintegrations.llm.chat import LlmChat, UserMessage
        
        chat = LlmChat(
            api_key=EMERGENT_LLM_KEY,
            session_id=f"comprehension-{passage_id}-{str(user['_id'])}",
            system_message="""You are a friendly reading tutor creating comprehension questions for children.
            Generate 3-4 questions: mix of multiple choice and short answer.
            Keep language simple and age-appropriate.
            Return JSON format: {"questions": [{"id": "q1", "type": "multiple_choice"|"short_answer", "question": "...", "options": ["a","b","c","d"] (for MC only), "correct": "..." (for MC only)}]}"""
        ).with_model("openai", "gpt-4.1")
        
        user_message = UserMessage(
            text=f"Create comprehension questions for this passage:\n\nTitle: {passage['title']}\n\n{passage['content']}"
        )
        
        response = await chat.send_message(user_message)
        
        # Parse JSON from response
        import json
        try:
            # Try to extract JSON from response
            if "{" in response and "}" in response:
                json_start = response.index("{")
                json_end = response.rindex("}") + 1
                questions_data = json.loads(response[json_start:json_end])
                return questions_data
        except Exception:
            pass
        
        return {"questions": [
            {"id": "q1", "type": "short_answer", "question": "What was this passage about?"}
        ]}
        
    except Exception as e:
        logger.error(f"AI comprehension error: {e}")
        return {"questions": [
            {"id": "q1", "type": "short_answer", "question": "What did you learn from this passage?"}
        ]}

@api_router.post("/ai/vocabulary")
async def get_vocabulary_help(request: VocabularyRequest, user=Depends(get_current_user)):
    """Get child-friendly definition and pronunciation help for a word"""
    if not EMERGENT_LLM_KEY:
        return {
            "word": request.word,
            "definition": f"'{request.word}' is a word you might find in books!",
            "example": f"Can you use '{request.word}' in a sentence?",
            "syllables": request.word
        }
    
    try:
        from emergentintegrations.llm.chat import LlmChat, UserMessage
        
        chat = LlmChat(
            api_key=EMERGENT_LLM_KEY,
            session_id=f"vocab-{str(user['_id'])}-{request.word}",
            system_message="""You are a friendly vocabulary helper for children.
            Explain words simply. Return JSON: {"word": "...", "definition": "simple definition", "example": "example sentence", "syllables": "word broken into syllables"}"""
        ).with_model("openai", "gpt-4.1")
        
        context_text = f" in the context: '{request.context}'" if request.context else ""
        user_message = UserMessage(text=f"Explain the word '{request.word}'{context_text} for a young reader.")
        
        response = await chat.send_message(user_message)
        
        import json
        try:
            if "{" in response and "}" in response:
                json_start = response.index("{")
                json_end = response.rindex("}") + 1
                return json.loads(response[json_start:json_end])
        except Exception:
            pass
        
        return {
            "word": request.word,
            "definition": response[:200] if len(response) > 200 else response,
            "example": f"The word '{request.word}' is interesting!",
            "syllables": request.word
        }
        
    except Exception as e:
        logger.error(f"Vocabulary AI error: {e}")
        return {
            "word": request.word,
            "definition": f"'{request.word}' is a great word to learn!",
            "example": f"Try using '{request.word}' in your own sentence!",
            "syllables": request.word
        }

@api_router.post("/ai/tutor")
async def ai_tutor_chat(request: AITutorRequest, user=Depends(get_current_user)):
    """Chat with AI reading tutor for encouragement and help"""
    user_profile = user.get("profile", {})
    grade = user_profile.get("grade_level", 2)
    
    if not EMERGENT_LLM_KEY:
        return {
            "message": "Great job reading today! Keep practicing and you'll become an amazing reader! 📚⭐",
            "encouragement": True
        }
    
    try:
        from emergentintegrations.llm.chat import LlmChat, UserMessage
        
        system_msg = f"""You are a warm, encouraging AI reading tutor named Reedy for a grade {grade} student.
        Be supportive, use simple language, celebrate effort, and give helpful reading tips.
        Keep responses brief (2-3 sentences max). Use friendly language appropriate for children.
        Never be harsh or critical. Focus on growth and encouragement."""
        
        chat = LlmChat(
            api_key=EMERGENT_LLM_KEY,
            session_id=f"tutor-{str(user['_id'])}",
            system_message=system_msg
        ).with_model("openai", "gpt-4.1")
        
        user_message = UserMessage(text=request.message)
        response = await chat.send_message(user_message)
        
        return {"message": response, "encouragement": True}
        
    except Exception as e:
        logger.error(f"AI tutor error: {e}")
        return {
            "message": "You're doing great! Every time you read, you become a better reader! Keep it up! 🌟",
            "encouragement": True
        }

@api_router.post("/ai/analyze-reading")
async def analyze_reading(passage_id: str, spoken_text: str, user=Depends(get_current_user)):
    """Analyze reading performance and provide feedback"""
    try:
        oid = ObjectId(passage_id)
    except Exception:
        raise HTTPException(status_code=400, detail="Invalid passage ID")
    passage = await db.passages.find_one({"_id": oid})
    if not passage:
        raise HTTPException(status_code=404, detail="Passage not found")
    
    original_words = passage["content"].lower().split()
    spoken_words = spoken_text.lower().split()
    
    # Simple word-by-word comparison
    errors = []
    words_correct = 0
    
    for i, expected in enumerate(original_words):
        # Clean punctuation
        expected_clean = ''.join(c for c in expected if c.isalnum())
        
        if i < len(spoken_words):
            spoken_clean = ''.join(c for c in spoken_words[i] if c.isalnum())
            
            if expected_clean == spoken_clean:
                words_correct += 1
            else:
                errors.append({
                    "word_index": i,
                    "expected_word": expected,
                    "spoken_word": spoken_words[i] if i < len(spoken_words) else "",
                    "error_type": "substitution"
                })
        else:
            errors.append({
                "word_index": i,
                "expected_word": expected,
                "spoken_word": "",
                "error_type": "omission"
            })
    
    # Check for insertions
    if len(spoken_words) > len(original_words):
        for i in range(len(original_words), len(spoken_words)):
            errors.append({
                "word_index": i,
                "expected_word": "",
                "spoken_word": spoken_words[i],
                "error_type": "insertion"
            })
    
    return {
        "words_correct": words_correct,
        "total_words": len(original_words),
        "errors": errors,
        "accuracy": round((words_correct / max(len(original_words), 1)) * 100, 1)
    }

# ==================== SEED DATA ====================

@api_router.post("/seed-passages")
async def seed_passages():
    """Seed the database with sample passages (idempotent - only seeds if empty)"""
    existing_count = await db.passages.count_documents({})
    if existing_count > 0:
        return {"message": f"Database already has {existing_count} passages, skipping seed"}
    
    sample_passages = [
        {
            "title": "The Friendly Dog",
            "content": "Max is a friendly dog. He has soft brown fur. Max loves to play in the park. He runs fast and catches the ball. Max wags his tail when he is happy. Everyone likes to pet Max.",
            "grade_level": 1,
            "reading_level": "beginner",
            "lexile_level": 200,
            "genre": "fiction",
            "theme": "animals",
            "vocabulary_words": ["friendly", "soft", "catches", "wags"],
            "estimated_time_minutes": 2
        },
        {
            "title": "My Garden",
            "content": "I have a small garden. I plant seeds in the soil. I water them every day. Soon green plants grow tall. Red tomatoes appear on the vines. I pick them and eat them for lunch. They taste so good!",
            "grade_level": 1,
            "reading_level": "beginner",
            "lexile_level": 250,
            "genre": "nonfiction",
            "theme": "nature",
            "vocabulary_words": ["garden", "seeds", "soil", "appear"],
            "estimated_time_minutes": 2
        },
        {
            "title": "The Lost Kitten",
            "content": "One rainy day, Emma found a tiny kitten under a bush. The kitten was wet and cold. Emma picked it up gently and took it home. She dried the kitten with a warm towel. Her mother helped her find the kitten's owner. The owner was so happy to have her kitten back. Emma felt proud that she helped.",
            "grade_level": 2,
            "reading_level": "beginner",
            "lexile_level": 350,
            "genre": "fiction",
            "theme": "kindness",
            "vocabulary_words": ["rainy", "gently", "towel", "owner", "proud"],
            "estimated_time_minutes": 3
        },
        {
            "title": "Amazing Butterflies",
            "content": "Butterflies are beautiful insects. They start life as tiny eggs. Then they become caterpillars that eat lots of leaves. Next, they make a chrysalis around themselves. Inside, something magical happens. They change into butterflies with colorful wings! Butterflies drink nectar from flowers using a long tube called a proboscis.",
            "grade_level": 2,
            "reading_level": "intermediate",
            "lexile_level": 450,
            "genre": "nonfiction",
            "theme": "science",
            "vocabulary_words": ["insects", "caterpillars", "chrysalis", "magical", "nectar", "proboscis"],
            "estimated_time_minutes": 3
        },
        {
            "title": "The Brave Little Boat",
            "content": "There once was a small wooden boat named Splash. Splash lived by a quiet lake with other boats. The big boats often laughed at Splash because he was so small. One stormy night, a child fell into the lake. The big boats were too scared of the waves. But brave little Splash sailed right into the storm. He reached the child and brought her safely to shore. After that day, no one ever laughed at Splash again. Sometimes the smallest can be the bravest.",
            "grade_level": 3,
            "reading_level": "intermediate",
            "lexile_level": 550,
            "genre": "fiction",
            "theme": "courage",
            "vocabulary_words": ["wooden", "stormy", "waves", "bravest", "safely"],
            "estimated_time_minutes": 4
        },
        {
            "title": "The Water Cycle",
            "content": "Water is always moving around our planet in a cycle. First, the sun heats water in oceans, lakes, and rivers. This makes the water evaporate, turning into water vapor that rises into the sky. As the vapor goes higher, it gets cooler and forms clouds through condensation. When clouds get heavy with water droplets, precipitation happens. Rain, snow, or hail falls back to Earth. The water flows into streams and rivers, eventually returning to the ocean. Then the cycle begins again!",
            "grade_level": 3,
            "reading_level": "intermediate",
            "lexile_level": 650,
            "genre": "nonfiction",
            "theme": "science",
            "vocabulary_words": ["cycle", "evaporate", "vapor", "condensation", "precipitation", "eventually"],
            "estimated_time_minutes": 4
        },
        {
            "title": "The Secret Treehouse",
            "content": "Maya discovered an old treehouse hidden deep in the forest behind her grandmother's house. Cobwebs covered the wooden walls, and dust floated in the beams of sunlight. She climbed the creaky ladder carefully. Inside, she found a journal filled with faded writing. It belonged to her grandmother when she was a girl! The pages described adventures, secret codes, and treasure maps. Maya's heart raced with excitement. She decided to follow the clues in the journal. Each page led to another discovery. By summer's end, Maya had not only found hidden treasures but also learned wonderful stories about her grandmother's childhood.",
            "grade_level": 4,
            "reading_level": "advanced",
            "lexile_level": 750,
            "genre": "fiction",
            "theme": "adventure",
            "vocabulary_words": ["discovered", "cobwebs", "journal", "faded", "adventures", "treasures"],
            "estimated_time_minutes": 5
        },
        {
            "title": "Volcanoes: Mountains of Fire",
            "content": "Volcanoes are openings in the Earth's crust where hot, melted rock called magma escapes from deep underground. When magma reaches the surface, it's called lava. Some volcanoes erupt explosively, shooting ash and rock high into the air. Others ooze lava slowly down their sides. Scientists called volcanologists study these powerful mountains to understand when they might erupt. They use special instruments to detect earthquakes and measure gases. This helps keep people living nearby safe. While volcanoes can be dangerous, they also create new land and fertile soil for farming. The Hawaiian Islands were formed entirely by volcanic activity over millions of years.",
            "grade_level": 4,
            "reading_level": "advanced",
            "lexile_level": 850,
            "genre": "nonfiction",
            "theme": "science",
            "vocabulary_words": ["crust", "magma", "explosively", "volcanologists", "instruments", "fertile", "volcanic"],
            "estimated_time_minutes": 5
        }
    ]
    
    for passage in sample_passages:
        passage["word_count"] = len(passage["content"].split())
        passage["created_at"] = datetime.utcnow()
    
    await db.passages.insert_many(sample_passages)
    return {"message": f"Seeded {len(sample_passages)} passages successfully"}

# ==================== PARENT/TEACHER DASHBOARD ====================

@api_router.get("/dashboard/students")
async def get_students_for_parent(user=Depends(get_current_user)):
    """Get list of students for parent/teacher"""
    if user["role"] not in ["parent", "teacher"]:
        raise HTTPException(status_code=403, detail="Access denied")
    
    # Find linked students
    links = await db.student_links.find({"guardian_id": str(user["_id"])}).to_list(100)
    student_ids = [link["student_id"] for link in links]
    
    students = []
    if student_ids:
        # Batch fetch all students and stats in two queries
        student_objects = await db.users.find(
            {"_id": {"$in": [ObjectId(sid) for sid in student_ids]}}
        ).to_list(len(student_ids))
        student_map = {str(s["_id"]): s for s in student_objects}
        
        stats_objects = await db.user_stats.find(
            {"user_id": {"$in": student_ids}}
        ).to_list(len(student_ids))
        stats_map = {s["user_id"]: s for s in stats_objects}
        
        for sid in student_ids:
            student = student_map.get(sid)
            if student:
                students.append({
                    "id": sid,
                    "name": student["name"],
                    "email": student["email"],
                    "profile": student.get("profile", {}),
                    "stats": stats_map.get(sid, {})
                })
    
    return {"students": students}

@api_router.post("/dashboard/link-student")
async def link_student(student_email: str, user=Depends(get_current_user)):
    """Link a student to parent/teacher account"""
    if user["role"] not in ["parent", "teacher"]:
        raise HTTPException(status_code=403, detail="Access denied")
    
    student = await db.users.find_one({"email": student_email, "role": "student"})
    if not student:
        raise HTTPException(status_code=404, detail="Student not found")
    
    # Check if already linked
    existing = await db.student_links.find_one({
        "guardian_id": str(user["_id"]),
        "student_id": str(student["_id"])
    })
    if existing:
        return {"message": "Student already linked"}
    
    await db.student_links.insert_one({
        "guardian_id": str(user["_id"]),
        "student_id": str(student["_id"]),
        "created_at": datetime.utcnow()
    })
    
    return {"message": "Student linked successfully"}

@api_router.get("/dashboard/student/{student_id}/sessions")
async def get_student_sessions(student_id: str, user=Depends(get_current_user)):
    """Get reading sessions for a specific student"""
    if user["role"] not in ["parent", "teacher"]:
        # Check if user is the student themselves
        if str(user["_id"]) != student_id:
            raise HTTPException(status_code=403, detail="Access denied")
    else:
        # Verify parent/teacher has access to this student
        link = await db.student_links.find_one({
            "guardian_id": str(user["_id"]),
            "student_id": student_id
        })
        if not link and str(user["_id"]) != student_id:
            raise HTTPException(status_code=403, detail="Student not linked to your account")
    
    sessions = await db.sessions.find(
        {"user_id": student_id}
    ).sort("completed_at", -1).limit(50).to_list(50)
    
    # Batch fetch all passage details in a single query
    passage_ids = list(set([s["passage_id"] for s in sessions if s.get("passage_id")]))
    passages_list = await db.passages.find(
        {"_id": {"$in": [ObjectId(pid) for pid in passage_ids]}}
    ).to_list(len(passage_ids))
    passage_map = {str(p["_id"]): p for p in passages_list}
    
    result = []
    for s in sessions:
        passage = passage_map.get(s.get("passage_id", ""))
        result.append({
            "id": str(s["_id"]),
            "passage_title": passage["title"] if passage else "Unknown",
            "wcpm": s.get("wcpm", 0),
            "accuracy_rate": s.get("accuracy_rate", 0),
            "fluency_score": s.get("fluency_score", 0),
            "completed_at": s.get("completed_at", datetime.utcnow()).isoformat()
        })
    
    return {"sessions": result}

# ==================== HEALTH CHECK ====================

@api_router.get("/")
async def root():
    return {"message": "FluentRead API is running", "version": "1.0.0"}

@api_router.get("/health")
async def health_check():
    return {"status": "healthy", "timestamp": datetime.utcnow().isoformat()}

# Include router and middleware
app.include_router(api_router)

app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.on_event("startup")
async def startup_event():
    """Auto-seed passages if database is empty"""
    try:
        count = await db.passages.count_documents({})
        if count == 0:
            logger.info("No passages found, auto-seeding database...")
            # Call seed directly
            sample_passages = [
                {
                    "title": "The Friendly Dog",
                    "content": "Max is a friendly dog. He has soft brown fur. Max loves to play in the park. He runs fast and catches the ball. Max wags his tail when he is happy. Everyone likes to pet Max.",
                    "grade_level": 1, "reading_level": "beginner", "lexile_level": 200,
                    "genre": "fiction", "theme": "animals",
                    "vocabulary_words": ["friendly", "soft", "catches", "wags"],
                    "estimated_time_minutes": 2
                },
                {
                    "title": "My Garden",
                    "content": "I have a small garden. I plant seeds in the soil. I water them every day. Soon green plants grow tall. Red tomatoes appear on the vines. I pick them and eat them for lunch. They taste so good!",
                    "grade_level": 1, "reading_level": "beginner", "lexile_level": 250,
                    "genre": "nonfiction", "theme": "nature",
                    "vocabulary_words": ["garden", "seeds", "soil", "appear"],
                    "estimated_time_minutes": 2
                },
                {
                    "title": "The Lost Kitten",
                    "content": "One rainy day, Emma found a tiny kitten under a bush. The kitten was wet and cold. Emma picked it up gently and took it home. She dried the kitten with a warm towel. Her mother helped her find the kitten's owner. The owner was so happy to have her kitten back. Emma felt proud that she helped.",
                    "grade_level": 2, "reading_level": "beginner", "lexile_level": 350,
                    "genre": "fiction", "theme": "kindness",
                    "vocabulary_words": ["rainy", "gently", "towel", "owner", "proud"],
                    "estimated_time_minutes": 3
                },
                {
                    "title": "Amazing Butterflies",
                    "content": "Butterflies are beautiful insects. They start life as tiny eggs. Then they become caterpillars that eat lots of leaves. Next, they make a chrysalis around themselves. Inside, something magical happens. They change into butterflies with colorful wings! Butterflies drink nectar from flowers using a long tube called a proboscis.",
                    "grade_level": 2, "reading_level": "intermediate", "lexile_level": 450,
                    "genre": "nonfiction", "theme": "science",
                    "vocabulary_words": ["insects", "caterpillars", "chrysalis", "magical", "nectar", "proboscis"],
                    "estimated_time_minutes": 3
                },
                {
                    "title": "The Brave Little Boat",
                    "content": "There once was a small wooden boat named Splash. Splash lived by a quiet lake with other boats. The big boats often laughed at Splash because he was so small. One stormy night, a child fell into the lake. The big boats were too scared of the waves. But brave little Splash sailed right into the storm. He reached the child and brought her safely to shore. After that day, no one ever laughed at Splash again. Sometimes the smallest can be the bravest.",
                    "grade_level": 3, "reading_level": "intermediate", "lexile_level": 550,
                    "genre": "fiction", "theme": "courage",
                    "vocabulary_words": ["wooden", "stormy", "waves", "bravest", "safely"],
                    "estimated_time_minutes": 4
                },
                {
                    "title": "The Water Cycle",
                    "content": "Water is always moving around our planet in a cycle. First, the sun heats water in oceans, lakes, and rivers. This makes the water evaporate, turning into water vapor that rises into the sky. As the vapor goes higher, it gets cooler and forms clouds through condensation. When clouds get heavy with water droplets, precipitation happens. Rain, snow, or hail falls back to Earth. The water flows into streams and rivers, eventually returning to the ocean. Then the cycle begins again!",
                    "grade_level": 3, "reading_level": "intermediate", "lexile_level": 650,
                    "genre": "nonfiction", "theme": "science",
                    "vocabulary_words": ["cycle", "evaporate", "vapor", "condensation", "precipitation", "eventually"],
                    "estimated_time_minutes": 4
                },
                {
                    "title": "The Secret Treehouse",
                    "content": "Maya discovered an old treehouse hidden deep in the forest behind her grandmother's house. Cobwebs covered the wooden walls, and dust floated in the beams of sunlight. She climbed the creaky ladder carefully. Inside, she found a journal filled with faded writing. It belonged to her grandmother when she was a girl! The pages described adventures, secret codes, and treasure maps. Maya's heart raced with excitement. She decided to follow the clues in the journal. Each page led to another discovery. By summer's end, Maya had not only found hidden treasures but also learned wonderful stories about her grandmother's childhood.",
                    "grade_level": 4, "reading_level": "advanced", "lexile_level": 750,
                    "genre": "fiction", "theme": "adventure",
                    "vocabulary_words": ["discovered", "cobwebs", "journal", "faded", "adventures", "treasures"],
                    "estimated_time_minutes": 5
                },
                {
                    "title": "Volcanoes: Mountains of Fire",
                    "content": "Volcanoes are openings in the Earth's crust where hot, melted rock called magma escapes from deep underground. When magma reaches the surface, it's called lava. Some volcanoes erupt explosively, shooting ash and rock high into the air. Others ooze lava slowly down their sides. Scientists called volcanologists study these powerful mountains to understand when they might erupt. They use special instruments to detect earthquakes and measure gases. This helps keep people living nearby safe. While volcanoes can be dangerous, they also create new land and fertile soil for farming. The Hawaiian Islands were formed entirely by volcanic activity over millions of years.",
                    "grade_level": 4, "reading_level": "advanced", "lexile_level": 850,
                    "genre": "nonfiction", "theme": "science",
                    "vocabulary_words": ["crust", "magma", "explosively", "volcanologists", "instruments", "fertile", "volcanic"],
                    "estimated_time_minutes": 5
                }
            ]
            for p in sample_passages:
                p["word_count"] = len(p["content"].split())
                p["created_at"] = datetime.utcnow()
            await db.passages.insert_many(sample_passages)
            logger.info(f"Auto-seeded {len(sample_passages)} passages")
        else:
            logger.info(f"Database already has {count} passages")
    except Exception as e:
        logger.error(f"Failed to auto-seed passages: {e}")

@app.on_event("shutdown")
async def shutdown_db_client():
    client.close()
