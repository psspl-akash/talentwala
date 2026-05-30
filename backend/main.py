import random
import shutil
import string
from contextlib import asynccontextmanager
from datetime import timedelta
from pathlib import Path

from fastapi import Depends, FastAPI, File, HTTPException, Request, UploadFile, status
from fastapi.middleware.cors import CORSMiddleware
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer
from fastapi.staticfiles import StaticFiles

try:
    from slowapi import Limiter, _rate_limit_exceeded_handler
    from slowapi.util import get_remote_address
    from slowapi.errors import RateLimitExceeded
    _limiter = Limiter(key_func=get_remote_address, default_limits=["200/minute"])
    _rate_limiting_available = True
except ImportError:
    _limiter = None
    _rate_limiting_available = False

try:
    import anthropic as _anthropic_sdk
    _anthropic_available = True
except ImportError:
    _anthropic_sdk = None  # type: ignore[assignment]
    _anthropic_available = False
from jose import JWTError
from pydantic import BaseModel, EmailStr
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from auth import create_access_token, decode_token, hash_password, verify_password
from config import settings
from database import Candidate, CandidateOnboarding, CandidateUnlock, ContactMessage, Employer, EmployerSubUser, Interview, Job, Notification, SavedJob, JobApplication, PurchaseHistory, get_db, init_db

try:
    import razorpay as razorpay_sdk
    _razorpay_client = razorpay_sdk.Client(auth=(settings.razorpay_key_id, settings.razorpay_key_secret))
except ImportError:

    _razorpay_client = None


# ---------------------------------------------------------------------------
# Lifespan — create tables & seed on startup
# ---------------------------------------------------------------------------
@asynccontextmanager
async def lifespan(app: FastAPI):
    await init_db()
    yield


app = FastAPI(title="Talentwale API", version="1.0.0", lifespan=lifespan)

# Rate limiting — attach limiter and 429 handler if slowapi is installed
if _rate_limiting_available and _limiter is not None:
    app.state.limiter = _limiter
    app.add_exception_handler(RateLimitExceeded, _rate_limit_exceeded_handler)  # type: ignore[arg-type]

app.add_middleware(
    CORSMiddleware,
    allow_origins=[settings.frontend_origin, "http://localhost:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# ── Rate-limit helper ── apply if slowapi is available, otherwise no-op ──────
def rate_limit(rule: str):
    """Apply a rate-limit rule if slowapi is installed, otherwise return identity."""
    if _rate_limiting_available and _limiter is not None:
        return _limiter.limit(rule)
    import functools
    def noop(fn):
        @functools.wraps(fn)
        async def wrapper(*args, **kwargs):
            return await fn(*args, **kwargs)
        return wrapper
    return noop


UPLOAD_DIR = Path("uploads")
UPLOAD_DIR.mkdir(exist_ok=True)
app.mount("/uploads", StaticFiles(directory=str(UPLOAD_DIR)), name="uploads")

# ---------------------------------------------------------------------------
# In-memory captcha store  { token: expected_value }
# ---------------------------------------------------------------------------
_captcha_store: dict[str, str] = {}
_bearer = HTTPBearer()


def _gen_captcha_token() -> str:
    return "".join(random.choices(string.ascii_letters + string.digits, k=32))


# ---------------------------------------------------------------------------
# JWT auth dependency
# ---------------------------------------------------------------------------
async def get_employer_email(
    credentials: HTTPAuthorizationCredentials = Depends(_bearer),
) -> str:
    try:
        payload = decode_token(credentials.credentials)
    except JWTError:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Invalid or expired token.")
    if payload.get("type") != "employer":
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Employer access only.")
    email: str | None = payload.get("sub")
    if not email:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Invalid token payload.")
    return email


def _get_token_payload(
    credentials: HTTPAuthorizationCredentials = Depends(_bearer),
) -> dict:
    try:
        return decode_token(credentials.credentials)
    except JWTError:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Invalid or expired token.")


def _require_access_users(payload: dict = Depends(_get_token_payload)) -> None:
    if payload.get("is_sub_user") and "access_users" not in (payload.get("permissions") or "").split(","):
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="You don't have permission to manage users.")


# ---------------------------------------------------------------------------
# Schemas
# ---------------------------------------------------------------------------

class CaptchaResponse(BaseModel):
    token: str
    value: str


class EmployerSignupRequest(BaseModel):
    full_name: str
    role: str
    email: EmailStr
    phone: str
    password: str
    confirm_password: str


class EmployerLoginRequest(BaseModel):
    email: EmailStr
    password: str
    captcha_token: str
    captcha_input: str


class CandidateLoginRequest(BaseModel):
    phone: str
    captcha_token: str
    captcha_input: str


class TokenResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"
    user_type: str
    name: str
    permissions: list[str] = []
    is_sub_user: bool = False


class CompanyRequest(BaseModel):
    company_name: str
    company_website: str = ""
    industry: str
    company_size: str


class JobRequest(BaseModel):
    title: str
    category: str = ""
    location: str
    job_type: str
    vacancies: int = 1
    experience: str = ""
    education: str = ""
    salary_type: str = "Monthly"
    salary_min: str = ""
    salary_max: str = ""
    skills: str = ""
    description: str
    status: str = "Draft"
    deadline: str | None = None


class JobResponse(BaseModel):
    id: int
    title: str
    location: str
    job_type: str
    status: str
    vacancies: int
    created_at: str
    deadline: str | None = None
    applications: int = 0

    class Config:
        from_attributes = True


class FullJobResponse(BaseModel):
    id: int
    title: str
    category: str
    location: str
    job_type: str
    status: str
    vacancies: int
    experience: str
    education: str
    salary_type: str
    salary_min: str
    salary_max: str
    description: str
    skills: str
    created_at: str
    deadline: str | None = None
    applications: int = 0


class JobUpdateRequest(BaseModel):
    title: str
    category: str = ""
    location: str
    job_type: str
    vacancies: int = 1
    experience: str = ""
    education: str = ""
    salary_type: str = "Monthly"
    salary_min: str = ""
    salary_max: str = ""
    skills: str = ""
    description: str
    status: str = "Draft"
    deadline: str | None = None


class StatusUpdate(BaseModel):
    status: str


class CandidateResponse(BaseModel):
    id: int
    name: str
    phone_masked: str


class StatsResponse(BaseModel):
    job_posted: int
    applicant: int
    job_closed: int
    favourite_candidate: int
    upcoming_interviews: int = 0


class CompanyProfileRequest(BaseModel):
    company_name: str = ""
    company_website: str = ""
    location: str = ""
    industry: str = ""
    sub_industries: str = ""
    company_type: str = ""
    company_size: str = ""
    year_founded: str = ""
    key_products: str = ""
    gst_number: str = ""
    pan_number: str = ""
    head_office_address: str = ""
    factory_address: str = ""
    about_company: str = ""


class SubUserCreateRequest(BaseModel):
    name: str
    email: str
    phone: str = ""
    role: str = ""
    permissions: list[str] = []
    password: str


class SubUserUpdateRequest(BaseModel):
    name: str
    email: str
    phone: str = ""
    role: str = ""
    permissions: list[str] = []


class SubUserChangePasswordRequest(BaseModel):
    new_password: str
    confirm_password: str


class UserListItem(BaseModel):
    id: int
    name: str
    email: str
    phone: str
    role: str
    is_account_owner: bool
    permissions: list[str]
    created_at: str


class ChangePasswordRequest(BaseModel):
    old_password: str
    new_password: str
    confirm_password: str


class ContactRequest(BaseModel):
    name: str
    email: EmailStr
    phone: str = ""
    subject: str = "General"
    message: str


class PublicJobItem(BaseModel):
    id: int
    title: str
    category: str
    location: str
    job_type: str
    vacancies: int
    experience: str
    salary_type: str
    salary_min: str
    salary_max: str
    description: str
    created_at: str
    company_name: str
    company_logo: str
    industry: str


class PublicJobsResponse(BaseModel):
    total_jobs: int
    total_vacancies: int
    jobs: list[PublicJobItem]


class CreateOrderRequest(BaseModel):
    plan: str  # Starter, Basic, Growth, Professional


class VerifyPaymentRequest(BaseModel):
    razorpay_order_id: str
    razorpay_payment_id: str
    razorpay_signature: str
    plan: str


class ApplicationStatusRequest(BaseModel):
    status: str  # Applied / Shortlisted / Rejected / Paused


class ScheduleInterviewRequest(BaseModel):
    scheduled_date: str               # yyyy-mm-dd
    scheduled_time: str = ""          # HH:MM
    interview_type: str = "In-Person" # In-Person / Video Call / Phone
    notes: str = ""
    job_id: int | None = None         # optional — supplied by resume-DB interviews


# ---------------------------------------------------------------------------
# Plans configuration
# ---------------------------------------------------------------------------

PLANS: dict[str, dict[str, int]] = {
    "Starter":      {"credits": 5000,  "amount_paise": 500000},   # ₹5000
    "Basic":        {"credits": 12000, "amount_paise": 1000000},  # ₹10000
    "Growth":       {"credits": 30000, "amount_paise": 2500000},  # ₹25000
    "Professional": {"credits": 75000, "amount_paise": 5000000},  # ₹50000
}


# ---------------------------------------------------------------------------
# Captcha
# ---------------------------------------------------------------------------

@app.get("/api/captcha", response_model=CaptchaResponse)
def get_captcha():
    value = "".join(random.choices(string.digits, k=4))
    token = _gen_captcha_token()
    _captcha_store[token] = value
    return CaptchaResponse(token=token, value=value)


def _verify_captcha(token: str, user_input: str) -> None:
    expected = _captcha_store.pop(token, None)
    if expected is None:
        raise HTTPException(status_code=400, detail="Captcha expired or invalid. Please refresh.")
    if user_input.strip() != expected:
        raise HTTPException(status_code=400, detail="Incorrect captcha. Please try again.")


# ---------------------------------------------------------------------------
# Employer signup  (Step 1)
# ---------------------------------------------------------------------------

@app.post("/api/auth/employer/signup", response_model=TokenResponse, status_code=status.HTTP_201_CREATED)
@rate_limit("10/hour")
async def employer_signup(request: Request, body: EmployerSignupRequest, db: AsyncSession = Depends(get_db)):
    _ = request  # consumed by @rate_limit
    if body.password != body.confirm_password:
        raise HTTPException(status_code=400, detail="Passwords do not match.")
    if len(body.password) < 6:
        raise HTTPException(status_code=400, detail="Password must be at least 6 characters.")
    if not body.full_name.strip():
        raise HTTPException(status_code=400, detail="Full name is required.")

    phone = body.phone.strip().lstrip("+").removeprefix("91")
    if not phone.isdigit() or len(phone) != 10:
        raise HTTPException(status_code=400, detail="Enter a valid 10-digit mobile number.")

    email_lower = body.email.lower()
    result = await db.execute(select(Employer).where(Employer.email == email_lower))
    if result.scalar_one_or_none():
        raise HTTPException(status_code=409, detail="An account with this email already exists.")

    hashed = hash_password(body.password)
    employer = Employer(
        name=body.full_name.strip(),
        email=email_lower,
        hashed_password=hashed.decode("utf-8") if isinstance(hashed, bytes) else hashed,
        role=body.role,
        phone=phone,
    )
    db.add(employer)
    await db.commit()
    await db.refresh(employer)

    token = create_access_token(
        {"sub": email_lower, "type": "employer", "name": employer.name},
        timedelta(minutes=settings.access_token_expire_minutes),
    )
    return TokenResponse(access_token=token, user_type="employer", name=employer.name)


# ---------------------------------------------------------------------------
# Register company  (Step 2)
# ---------------------------------------------------------------------------

@app.put("/api/employer/company", status_code=200)
async def register_company(
    body: CompanyRequest,
    employer_email: str = Depends(get_employer_email),
    db: AsyncSession = Depends(get_db),
):
    if not body.company_name.strip():
        raise HTTPException(status_code=400, detail="Company name is required.")
    if not body.industry:
        raise HTTPException(status_code=400, detail="Industry is required.")
    if not body.company_size:
        raise HTTPException(status_code=400, detail="Company size is required.")

    result = await db.execute(select(Employer).where(Employer.email == employer_email))
    employer = result.scalar_one_or_none()
    if not employer:
        raise HTTPException(status_code=404, detail="Employer not found.")

    employer.company = body.company_name.strip()
    employer.company_website = body.company_website.strip()
    employer.industry = body.industry
    employer.company_size = body.company_size
    await db.commit()
    return {"message": "Company registered successfully."}


# ---------------------------------------------------------------------------
# Post first job  (Step 3)
# ---------------------------------------------------------------------------

@app.post("/api/employer/job", status_code=status.HTTP_201_CREATED)
async def post_job(
    body: JobRequest,
    employer_email: str = Depends(get_employer_email),
    db: AsyncSession = Depends(get_db),
):
    if not body.title.strip():
        raise HTTPException(status_code=400, detail="Job title is required.")
    if not body.location.strip():
        raise HTTPException(status_code=400, detail="Job location is required.")
    if not body.job_type:
        raise HTTPException(status_code=400, detail="Job type is required.")
    if not body.description.strip():
        raise HTTPException(status_code=400, detail="Job description is required.")

    result = await db.execute(select(Employer).where(Employer.email == employer_email))
    employer = result.scalar_one_or_none()
    if not employer:
        raise HTTPException(status_code=404, detail="Employer not found.")

    # Check credits / free plan limit
    if employer.plan_name == "Free":
        if employer.free_jobs_posted >= 1:
            raise HTTPException(status_code=402, detail="You've used your free job post. Please purchase credits to post more jobs.")
        # free post: no credit deduction, just increment counter
        employer.free_jobs_posted += 1
    else:
        if employer.credits < 300:
            raise HTTPException(status_code=402, detail="Insufficient credits. You need 300 credits to post a job.")
        employer.credits -= 300

    allowed_statuses = {"Draft", "Active", "Closed", "Paused", "Archived"}
    job_status = body.status if body.status in allowed_statuses else "Draft"

    job = Job(
        employer_id=employer.id,
        title=body.title.strip(),
        category=body.category.strip(),
        location=body.location.strip(),
        job_type=body.job_type,
        status=job_status,
        vacancies=max(1, body.vacancies),
        experience=body.experience,
        education=body.education,
        salary_type=body.salary_type,
        salary_min=body.salary_min.strip(),
        salary_max=body.salary_max.strip(),
        description=body.description.strip(),
        skills=body.skills.strip(),
        deadline=body.deadline or None,
    )
    db.add(job)
    await db.commit()
    return {"message": "Job posted successfully."}


# ---------------------------------------------------------------------------
# Employer dashboard stats
# ---------------------------------------------------------------------------

@app.get("/api/employer/stats", response_model=StatsResponse)
async def employer_stats(
    employer_email: str = Depends(get_employer_email),
    db: AsyncSession = Depends(get_db),
):
    result = await db.execute(select(Employer).where(Employer.email == employer_email))
    employer = result.scalar_one_or_none()
    if not employer:
        raise HTTPException(status_code=404, detail="Employer not found.")

    from sqlalchemy import func as sqlfunc
    job_total = await db.scalar(
        select(sqlfunc.count()).select_from(Job).where(Job.employer_id == employer.id)
    )
    job_closed = await db.scalar(
        select(sqlfunc.count()).select_from(Job).where(
            Job.employer_id == employer.id, Job.status == "Closed"
        )
    )
    from sqlalchemy import func as sqlfunc2
    from datetime import date
    applicant_count = await db.scalar(
        select(sqlfunc2.count(JobApplication.id))
        .select_from(JobApplication)
        .join(Job, JobApplication.job_id == Job.id)
        .where(Job.employer_id == employer.id)
    ) or 0
    today_str = date.today().isoformat()
    interview_count = await db.scalar(
        select(sqlfunc2.count(Interview.id))
        .where(Interview.employer_id == employer.id, Interview.scheduled_date >= today_str, Interview.status == "Scheduled")
    ) or 0
    return StatsResponse(
        job_posted=job_total or 0,
        applicant=int(applicant_count),
        job_closed=job_closed or 0,
        favourite_candidate=0,
        upcoming_interviews=int(interview_count),
    )


# ---------------------------------------------------------------------------
# Employer jobs list
# ---------------------------------------------------------------------------

@app.get("/api/employer/jobs", response_model=list[JobResponse])
async def list_employer_jobs(
    employer_email: str = Depends(get_employer_email),
    db: AsyncSession = Depends(get_db),
):
    result = await db.execute(select(Employer).where(Employer.email == employer_email))
    employer = result.scalar_one_or_none()
    if not employer:
        raise HTTPException(status_code=404, detail="Employer not found.")

    jobs_result = await db.execute(
        select(Job).where(Job.employer_id == employer.id).order_by(Job.created_at.desc())
    )
    jobs = jobs_result.scalars().all()
    return [
        JobResponse(
            id=j.id,
            title=j.title,
            location=j.location,
            job_type=j.job_type,
            status=j.status,
            vacancies=j.vacancies,
            created_at=j.created_at.strftime("%d/%m/%Y"),
            deadline=getattr(j, "deadline", None),
            applications=0,
        )
        for j in jobs
    ]


# ---------------------------------------------------------------------------
# Quick status update
# ---------------------------------------------------------------------------

@app.patch("/api/employer/jobs/{job_id}/status")
async def patch_job_status(
    job_id: int,
    body: StatusUpdate,
    employer_email: str = Depends(get_employer_email),
    db: AsyncSession = Depends(get_db),
):
    allowed_statuses = {"Draft", "Active", "Closed", "Paused", "Archived"}
    if body.status not in allowed_statuses:
        raise HTTPException(status_code=400, detail="Invalid status.")

    result = await db.execute(select(Employer).where(Employer.email == employer_email))
    employer = result.scalar_one_or_none()
    if not employer:
        raise HTTPException(status_code=404, detail="Employer not found.")

    job_result = await db.execute(
        select(Job).where(Job.id == job_id, Job.employer_id == employer.id)
    )
    job = job_result.scalar_one_or_none()
    if not job:
        raise HTTPException(status_code=404, detail="Job not found.")

    job.status = body.status
    await db.commit()
    return {"status": job.status}


# ---------------------------------------------------------------------------
# Delete a job
# ---------------------------------------------------------------------------

@app.delete("/api/employer/jobs/{job_id}", status_code=204)
async def delete_job(
    job_id: int,
    employer_email: str = Depends(get_employer_email),
    db: AsyncSession = Depends(get_db),
):
    result = await db.execute(select(Employer).where(Employer.email == employer_email))
    employer = result.scalar_one_or_none()
    if not employer:
        raise HTTPException(status_code=404, detail="Employer not found.")

    if employer.plan_name == "Free":
        raise HTTPException(status_code=403, detail="Free plan users cannot delete job posts. Please upgrade your plan.")

    if employer.credits < 200:
        raise HTTPException(
            status_code=402,
            detail=f"Insufficient credits. Deleting a job costs 200 credits (you have {employer.credits})."
        )

    job_result = await db.execute(
        select(Job).where(Job.id == job_id, Job.employer_id == employer.id)
    )
    job = job_result.scalar_one_or_none()
    if not job:
        raise HTTPException(status_code=404, detail="Job not found.")

    employer.credits -= 200
    await db.delete(job)
    await db.commit()


# ---------------------------------------------------------------------------
# Get single job
# ---------------------------------------------------------------------------

@app.get("/api/employer/jobs/{job_id}", response_model=FullJobResponse)
async def get_job(
    job_id: int,
    employer_email: str = Depends(get_employer_email),
    db: AsyncSession = Depends(get_db),
):
    result = await db.execute(select(Employer).where(Employer.email == employer_email))
    employer = result.scalar_one_or_none()
    if not employer:
        raise HTTPException(status_code=404, detail="Employer not found.")

    job_result = await db.execute(
        select(Job).where(Job.id == job_id, Job.employer_id == employer.id)
    )
    job = job_result.scalar_one_or_none()
    if not job:
        raise HTTPException(status_code=404, detail="Job not found.")

    return FullJobResponse(
        id=job.id,
        title=job.title,
        category=getattr(job, "category", ""),
        location=job.location,
        job_type=job.job_type,
        status=job.status,
        vacancies=job.vacancies,
        experience=getattr(job, "experience", ""),
        education=getattr(job, "education", ""),
        salary_type=getattr(job, "salary_type", "Monthly"),
        salary_min=job.salary_min,
        salary_max=job.salary_max,
        description=job.description,
        skills=job.skills,
        created_at=job.created_at.strftime("%d/%m/%Y"),
        deadline=getattr(job, "deadline", None),
        applications=0,
    )


# ---------------------------------------------------------------------------
# Update job
# ---------------------------------------------------------------------------

@app.put("/api/employer/jobs/{job_id}")
async def update_job(
    job_id: int,
    body: JobUpdateRequest,
    employer_email: str = Depends(get_employer_email),
    db: AsyncSession = Depends(get_db),
):
    result = await db.execute(select(Employer).where(Employer.email == employer_email))
    employer = result.scalar_one_or_none()
    if not employer:
        raise HTTPException(status_code=404, detail="Employer not found.")

    if employer.plan_name == "Free":
        raise HTTPException(status_code=403, detail="Free plan users cannot edit job posts. Please upgrade your plan.")

    if employer.credits < 150:
        raise HTTPException(
            status_code=402,
            detail=f"Insufficient credits. Editing a job costs 150 credits (you have {employer.credits})."
        )

    job_result = await db.execute(
        select(Job).where(Job.id == job_id, Job.employer_id == employer.id)
    )
    job = job_result.scalar_one_or_none()
    if not job:
        raise HTTPException(status_code=404, detail="Job not found.")

    employer.credits -= 150
    allowed_statuses = {"Draft", "Active", "Closed", "Paused", "Archived"}
    job.title = body.title.strip()
    job.category = body.category.strip()
    job.location = body.location.strip()
    job.job_type = body.job_type
    job.status = body.status if body.status in allowed_statuses else job.status
    job.vacancies = max(1, body.vacancies)
    job.experience = body.experience
    job.education = body.education
    job.salary_type = body.salary_type
    job.salary_min = body.salary_min.strip()
    job.salary_max = body.salary_max.strip()
    job.skills = body.skills.strip()
    job.description = body.description.strip()
    job.deadline = body.deadline or None

    await db.commit()
    return {"message": "Job updated successfully.", "credits_remaining": employer.credits}


# ---------------------------------------------------------------------------
# Suggested candidates (dashboard widget)
# ---------------------------------------------------------------------------

@app.get("/api/employer/candidates", response_model=list[CandidateResponse])
async def suggested_candidates(
    employer_email: str = Depends(get_employer_email),
    db: AsyncSession = Depends(get_db),
):
    result = await db.execute(select(Candidate).limit(6))
    candidates = result.scalars().all()
    return [
        CandidateResponse(
            id=c.id,
            name=c.name,
            phone_masked=c.phone[:2] + "****" + c.phone[-2:] if len(c.phone) >= 4 else "****",
        )
        for c in candidates
    ]


# ---------------------------------------------------------------------------
# Employer login
# ---------------------------------------------------------------------------

@app.post("/api/auth/employer/login", response_model=TokenResponse)
@rate_limit("20/minute")
async def employer_login(request: Request, body: EmployerLoginRequest, db: AsyncSession = Depends(get_db)):
    _ = request  # consumed by @rate_limit
    _verify_captcha(body.captcha_token, body.captcha_input)
    email_lower = body.email.lower()

    # Try account owner first
    result = await db.execute(select(Employer).where(Employer.email == email_lower))
    employer = result.scalar_one_or_none()
    if employer and verify_password(body.password, employer.hashed_password):
        token = create_access_token(
            {
                "sub": employer.email, 
                "type": "employer", 
                "name": employer.name,
                "user_email": employer.email
            },
            timedelta(minutes=settings.access_token_expire_minutes),
        )
        return TokenResponse(access_token=token, user_type="employer", name=employer.name, permissions=[], is_sub_user=False)

    # Try sub-users
    sub_result = await db.execute(
        select(EmployerSubUser).where(EmployerSubUser.email == email_lower)
    )
    sub_user = sub_result.scalar_one_or_none()
    if sub_user and sub_user.hashed_password and verify_password(body.password, sub_user.hashed_password):
        owner_result = await db.execute(select(Employer).where(Employer.id == sub_user.employer_id))
        owner = owner_result.scalar_one_or_none()
        if not owner:
            raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Invalid email or password.")
        permissions = [p.strip() for p in sub_user.permissions.split(",") if p.strip()] if sub_user.permissions else []
        token = create_access_token(
            {
                "sub": owner.email,
                "type": "employer",
                "name": sub_user.name,
                "is_sub_user": True,
                "permissions": sub_user.permissions,
                "user_email": sub_user.email,
            },
            timedelta(minutes=settings.access_token_expire_minutes),
        )
        return TokenResponse(access_token=token, user_type="employer", name=sub_user.name, permissions=permissions, is_sub_user=True)

    raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Invalid email or password.")


# ---------------------------------------------------------------------------
# Candidate login
# ---------------------------------------------------------------------------

@app.post("/api/auth/candidate/login", response_model=TokenResponse)
@rate_limit("20/minute")
async def candidate_login(request: Request, body: CandidateLoginRequest, db: AsyncSession = Depends(get_db)):
    _ = request  # consumed by @rate_limit
    _verify_captcha(body.captcha_token, body.captcha_input)

    phone = body.phone.strip().lstrip("+").removeprefix("91")
    if not phone.isdigit() or len(phone) != 10:
        raise HTTPException(status_code=400, detail="Enter a valid 10-digit mobile number.")

    result = await db.execute(select(Candidate).where(Candidate.phone == phone))
    candidate = result.scalar_one_or_none()

    if not candidate:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="No account found for this mobile number.")

    token = create_access_token(
        {"sub": phone, "type": "candidate", "name": candidate.name},
        timedelta(minutes=settings.access_token_expire_minutes),
    )
    return TokenResponse(access_token=token, user_type="candidate", name=candidate.name)


# ---------------------------------------------------------------------------
# Company profile (My Company page)
# ---------------------------------------------------------------------------

@app.get("/api/employer/company")
async def get_company_profile(
    employer_email: str = Depends(get_employer_email),
    db: AsyncSession = Depends(get_db),
):
    result = await db.execute(select(Employer).where(Employer.email == employer_email))
    employer = result.scalar_one_or_none()
    if not employer:
        raise HTTPException(status_code=404, detail="Employer not found.")
    return {
        "company_name": employer.company,
        "email": employer.email,
        "company_website": employer.company_website,
        "location": getattr(employer, "location", ""),
        "industry": employer.industry,
        "sub_industries": getattr(employer, "sub_industries", ""),
        "company_type": getattr(employer, "company_type", ""),
        "company_size": employer.company_size,
        "year_founded": getattr(employer, "year_founded", ""),
        "key_products": getattr(employer, "key_products", ""),
        "gst_number": getattr(employer, "gst_number", ""),
        "pan_number": getattr(employer, "pan_number", ""),
        "head_office_address": getattr(employer, "head_office_address", ""),
        "factory_address": getattr(employer, "factory_address", ""),
        "about_company": getattr(employer, "about_company", ""),
        "banner_image": getattr(employer, "banner_image", ""),
        "logo_image": getattr(employer, "logo_image", ""),
        "gst_certificate": getattr(employer, "gst_certificate", ""),
        "pan_document": getattr(employer, "pan_document", ""),
    }


@app.put("/api/employer/company-profile")
async def update_company_profile(
    body: CompanyProfileRequest,
    employer_email: str = Depends(get_employer_email),
    db: AsyncSession = Depends(get_db),
):
    result = await db.execute(select(Employer).where(Employer.email == employer_email))
    employer = result.scalar_one_or_none()
    if not employer:
        raise HTTPException(status_code=404, detail="Employer not found.")

    employer.company = body.company_name.strip()
    employer.company_website = body.company_website.strip()
    employer.industry = body.industry.strip()
    employer.company_size = body.company_size
    employer.location = body.location.strip()
    employer.sub_industries = body.sub_industries.strip()
    employer.company_type = body.company_type
    employer.year_founded = body.year_founded.strip()
    employer.key_products = body.key_products.strip()
    employer.gst_number = body.gst_number.strip()
    employer.pan_number = body.pan_number.strip()
    employer.head_office_address = body.head_office_address.strip()
    employer.factory_address = body.factory_address.strip()
    employer.about_company = body.about_company.strip()
    await db.commit()
    return {"message": "Company profile updated successfully."}


# ---------------------------------------------------------------------------
# File upload for company profile
# ---------------------------------------------------------------------------

_UPLOAD_FIELDS = {"banner_image", "logo_image", "gst_certificate", "pan_document"}
_IMAGE_FIELDS = {"banner_image", "logo_image"}


@app.post("/api/employer/upload/{field}")
async def upload_company_file(
    field: str,
    file: UploadFile = File(...),
    employer_email: str = Depends(get_employer_email),
    db: AsyncSession = Depends(get_db),
):
    if field not in _UPLOAD_FIELDS:
        raise HTTPException(status_code=400, detail="Invalid upload field.")

    if field in _IMAGE_FIELDS:
        if not (file.content_type or "").startswith("image/"):
            raise HTTPException(status_code=400, detail="Only image files are allowed.")
    else:
        allowed = {"application/pdf", "image/jpeg", "image/jpg", "image/png"}
        if (file.content_type or "") not in allowed:
            raise HTTPException(status_code=400, detail="Only PDF or image files are allowed.")

    result = await db.execute(select(Employer).where(Employer.email == employer_email))
    employer = result.scalar_one_or_none()
    if not employer:
        raise HTTPException(status_code=404, detail="Employer not found.")

    raw_name = file.filename or "upload"
    ext = raw_name.rsplit(".", 1)[-1].lower() if "." in raw_name else "bin"
    employer_dir = UPLOAD_DIR / str(employer.id)
    employer_dir.mkdir(exist_ok=True)
    dest = employer_dir / f"{field}.{ext}"

    content = await file.read()
    dest.write_bytes(content)

    url = f"/uploads/{employer.id}/{field}.{ext}"
    setattr(employer, field, url)
    await db.commit()
    return {"url": url}


# ---------------------------------------------------------------------------
# Manage users
# ---------------------------------------------------------------------------

@app.get("/api/employer/users", response_model=list[UserListItem])
async def list_users(
    employer_email: str = Depends(get_employer_email),
    _: None = Depends(_require_access_users),
    db: AsyncSession = Depends(get_db),
):
    result = await db.execute(select(Employer).where(Employer.email == employer_email))
    employer = result.scalar_one_or_none()
    if not employer:
        raise HTTPException(status_code=404, detail="Employer not found.")

    sub_result = await db.execute(
        select(EmployerSubUser)
        .where(EmployerSubUser.employer_id == employer.id)
        .order_by(EmployerSubUser.created_at)
    )
    sub_users = sub_result.scalars().all()

    items: list[UserListItem] = [
        UserListItem(
            id=employer.id,
            name=employer.name,
            email=employer.email,
            phone=employer.phone,
            role=employer.role or "Account Owner",
            is_account_owner=True,
            permissions=["manage_subscription", "post_jobs", "ai_manpower", "view_all_jobs", "access_resume_db", "access_users"],
            created_at=employer.created_at.strftime("%d/%m/%Y"),
        )
    ]
    for u in sub_users:
        items.append(UserListItem(
            id=u.id,
            name=u.name,
            email=u.email,
            phone=u.phone,
            role=u.role,
            is_account_owner=False,
            permissions=[p.strip() for p in u.permissions.split(",") if p.strip()] if u.permissions else [],
            created_at=u.created_at.strftime("%d/%m/%Y"),
        ))
    return items


@app.post("/api/employer/users", status_code=201)
async def create_sub_user(
    body: SubUserCreateRequest,
    employer_email: str = Depends(get_employer_email),
    _: None = Depends(_require_access_users),
    db: AsyncSession = Depends(get_db),
):
    if not body.name.strip():
        raise HTTPException(status_code=400, detail="Name is required.")
    if not body.email.strip():
        raise HTTPException(status_code=400, detail="Email is required.")
    if len(body.password) < 6:
        raise HTTPException(status_code=400, detail="Password must be at least 6 characters.")

    result = await db.execute(select(Employer).where(Employer.email == employer_email))
    employer = result.scalar_one_or_none()
    if not employer:
        raise HTTPException(status_code=404, detail="Employer not found.")

    phone = body.phone.strip().lstrip("+").removeprefix("91")
    hashed = hash_password(body.password)
    sub_user = EmployerSubUser(
        employer_id=employer.id,
        name=body.name.strip(),
        email=body.email.strip().lower(),
        phone=phone,
        role=body.role.strip(),
        permissions=",".join(body.permissions),
        hashed_password=hashed.decode("utf-8") if isinstance(hashed, bytes) else hashed,
    )
    db.add(sub_user)
    await db.commit()
    await db.refresh(sub_user)
    return {"id": sub_user.id, "message": "User created successfully."}


@app.put("/api/employer/users/{user_id}")
async def update_sub_user(
    user_id: int,
    body: SubUserUpdateRequest,
    employer_email: str = Depends(get_employer_email),
    _: None = Depends(_require_access_users),
    db: AsyncSession = Depends(get_db),
):
    if not body.name.strip():
        raise HTTPException(status_code=400, detail="Name is required.")

    result = await db.execute(select(Employer).where(Employer.email == employer_email))
    employer = result.scalar_one_or_none()
    if not employer:
        raise HTTPException(status_code=404, detail="Employer not found.")

    sub_result = await db.execute(
        select(EmployerSubUser).where(
            EmployerSubUser.id == user_id,
            EmployerSubUser.employer_id == employer.id,
        )
    )
    sub_user = sub_result.scalar_one_or_none()
    if not sub_user:
        raise HTTPException(status_code=404, detail="User not found.")

    phone = body.phone.strip().lstrip("+").removeprefix("91")
    sub_user.name = body.name.strip()
    sub_user.email = body.email.strip().lower()
    sub_user.phone = phone
    sub_user.role = body.role.strip()
    sub_user.permissions = ",".join(body.permissions)
    await db.commit()
    return {"message": "User updated successfully."}


@app.put("/api/employer/users/{user_id}/password")
async def change_sub_user_password(
    user_id: int,
    body: SubUserChangePasswordRequest,
    employer_email: str = Depends(get_employer_email),
    _: None = Depends(_require_access_users),
    db: AsyncSession = Depends(get_db),
):
    if body.new_password != body.confirm_password:
        raise HTTPException(status_code=400, detail="Passwords do not match.")
    if len(body.new_password) < 6:
        raise HTTPException(status_code=400, detail="Password must be at least 6 characters.")

    result = await db.execute(select(Employer).where(Employer.email == employer_email))
    employer = result.scalar_one_or_none()
    if not employer:
        raise HTTPException(status_code=404, detail="Employer not found.")

    sub_result = await db.execute(
        select(EmployerSubUser).where(
            EmployerSubUser.id == user_id,
            EmployerSubUser.employer_id == employer.id,
        )
    )
    sub_user = sub_result.scalar_one_or_none()
    if not sub_user:
        raise HTTPException(status_code=404, detail="User not found.")

    hashed = hash_password(body.new_password)
    sub_user.hashed_password = hashed.decode("utf-8") if isinstance(hashed, bytes) else hashed
    await db.commit()
    return {"message": "Password updated successfully."}


@app.delete("/api/employer/users/{user_id}", status_code=204)
async def delete_sub_user(
    user_id: int,
    employer_email: str = Depends(get_employer_email),
    _: None = Depends(_require_access_users),
    db: AsyncSession = Depends(get_db),
):
    result = await db.execute(select(Employer).where(Employer.email == employer_email))
    employer = result.scalar_one_or_none()
    if not employer:
        raise HTTPException(status_code=404, detail="Employer not found.")

    sub_result = await db.execute(
        select(EmployerSubUser).where(
            EmployerSubUser.id == user_id,
            EmployerSubUser.employer_id == employer.id,
        )
    )
    sub_user = sub_result.scalar_one_or_none()
    if not sub_user:
        raise HTTPException(status_code=404, detail="User not found.")

    await db.delete(sub_user)
    await db.commit()


# ---------------------------------------------------------------------------
# Change logged-in user password
# ---------------------------------------------------------------------------

@app.put("/api/employer/change-password")
async def change_password(
    body: ChangePasswordRequest,
    payload: dict = Depends(_get_token_payload),
    db: AsyncSession = Depends(get_db),
):
    if body.new_password != body.confirm_password:
        raise HTTPException(status_code=400, detail="Passwords do not match.")
    if len(body.new_password) < 6:
        raise HTTPException(status_code=400, detail="Password must be at least 6 characters.")
        
    employer_email = payload.get("sub")
    is_sub_user = payload.get("is_sub_user", False)
    
    result = await db.execute(select(Employer).where(Employer.email == employer_email))
    employer = result.scalar_one_or_none()
    if not employer:
        raise HTTPException(status_code=404, detail="Employer not found.")
        
    if is_sub_user:
        sub_user_email = payload.get("user_email")
        if not sub_user_email:
            raise HTTPException(status_code=400, detail="Session expired or invalid. Please re-login.")
        sub_result = await db.execute(
            select(EmployerSubUser).where(EmployerSubUser.email == sub_user_email)
        )
        user_obj = sub_result.scalar_one_or_none()
        if not user_obj:
            raise HTTPException(status_code=404, detail="User not found.")
    else:
        user_obj = employer
        
    if not verify_password(body.old_password, user_obj.hashed_password):
        raise HTTPException(status_code=400, detail="Incorrect old password.")
        
    hashed = hash_password(body.new_password)
    user_obj.hashed_password = hashed.decode("utf-8") if isinstance(hashed, bytes) else hashed
    await db.commit()
    return {"message": "Password changed successfully."}


# ---------------------------------------------------------------------------
# Public meta endpoints (industries / locations)
# ---------------------------------------------------------------------------

@app.get("/api/jobs/industries")
async def jobs_industries(db: AsyncSession = Depends(get_db)):
    from sqlalchemy import func as sqlfunc
    result = await db.execute(
        select(Employer.industry, sqlfunc.count(Job.id).label("cnt"))
        .select_from(Job)
        .join(Employer, Job.employer_id == Employer.id)
        .where(Job.status == "Active", Employer.industry != "")
        .group_by(Employer.industry)
        .order_by(sqlfunc.count(Job.id).desc())
    )
    return [{"name": row.industry, "count": row.cnt} for row in result.all()]


@app.get("/api/jobs/locations")
async def jobs_locations(db: AsyncSession = Depends(get_db)):
    result = await db.execute(
        select(Job.location).where(Job.status == "Active", Job.location != "").distinct().order_by(Job.location)
    )
    return [{"name": row[0]} for row in result.all() if row[0]]


# ---------------------------------------------------------------------------
# Public jobs listing (no auth)
# ---------------------------------------------------------------------------

@app.get("/api/jobs", response_model=PublicJobsResponse)
async def public_jobs_list(
    industry: str = "",
    department: str = "",
    location: str = "",
    job_type: str = "",
    q: str = "",
    sort: str = "newest",
    page: int = 1,
    per_page: int = 10,
    db: AsyncSession = Depends(get_db),
):
    from sqlalchemy import func as sqlfunc, or_

    def _filters(stmt):
        stmt = stmt.where(Job.status == "Active")
        if industry:
            inds = [v.strip() for v in industry.split(",") if v.strip()]
            if inds:
                stmt = stmt.where(or_(*[Employer.industry.ilike(f"%{v}%") for v in inds]))
        if department:
            depts = [v.strip() for v in department.split(",") if v.strip()]
            if depts:
                stmt = stmt.where(or_(*[Job.category.ilike(f"%{v}%") for v in depts]))
        if location:
            stmt = stmt.where(Job.location.ilike(f"%{location}%"))
        if job_type:
            types = [v.strip() for v in job_type.split(",") if v.strip()]
            if types:
                stmt = stmt.where(Job.job_type.in_(types))
        if q:
            kw = f"%{q}%"
            stmt = stmt.where(
                or_(Job.title.ilike(kw), Job.skills.ilike(kw),
                    Job.description.ilike(kw), Employer.company.ilike(kw))
            )
        return stmt

    count_q = _filters(
        select(sqlfunc.count(Job.id), sqlfunc.sum(Job.vacancies))
        .select_from(Job)
        .join(Employer, Job.employer_id == Employer.id)
    )
    total_jobs_val, total_vac_val = (await db.execute(count_q)).one()

    data_q = _filters(
        select(Job, Employer).join(Employer, Job.employer_id == Employer.id)
    )
    order = Job.created_at.asc() if sort == "oldest" else Job.created_at.desc()
    rows = (await db.execute(data_q.order_by(order).offset((page - 1) * per_page).limit(per_page))).all()

    return PublicJobsResponse(
        total_jobs=total_jobs_val or 0,
        total_vacancies=int(total_vac_val or 0),
        jobs=[
            PublicJobItem(
                id=j.id,
                title=j.title,
                category=getattr(j, "category", ""),
                location=j.location,
                job_type=j.job_type,
                vacancies=j.vacancies,
                experience=getattr(j, "experience", ""),
                salary_type=getattr(j, "salary_type", "Monthly"),
                salary_min=j.salary_min,
                salary_max=j.salary_max,
                description=j.description,
                created_at=j.created_at.strftime("%d/%m/%Y"),
                company_name=e.company,
                company_logo=getattr(e, "logo_image", ""),
                industry=e.industry,
            )
            for j, e in rows
        ],
    )


# ---------------------------------------------------------------------------
# Candidate auth dependency
# ---------------------------------------------------------------------------

async def get_candidate_phone(
    credentials: HTTPAuthorizationCredentials = Depends(_bearer),
) -> str:
    try:
        payload = decode_token(credentials.credentials)
    except JWTError:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Invalid or expired token.")
    if payload.get("type") != "candidate":
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Candidate access only.")
    phone: str | None = payload.get("sub")
    if not phone:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Invalid token payload.")
    return phone


def _normalise_phone(raw: str) -> str:
    """Strip +91 / country code / spaces / dashes, return last 10 digits."""
    digits = "".join(c for c in raw if c.isdigit())
    if len(digits) > 10:
        digits = digits[-10:]
    return digits


# ---------------------------------------------------------------------------
# Candidate schemas
# ---------------------------------------------------------------------------

class CandidatePhoneCheck(BaseModel):
    phone: str


class CandidateRegisterRequest(BaseModel):
    phone: str
    name: str
    email: str
    gender: str


class CandidatePreferencesRequest(BaseModel):
    departments: list[str] = []
    job_titles: list[str] = []
    locations: list[str] = []
    industries: list[str] = []
    sub_industries: list[str] = []


class CandidateExperienceRequest(BaseModel):
    experience_type: str
    profile_method: str = ""


class CandidatePersonalRequest(BaseModel):
    date_of_birth: str = ""
    current_location: str = ""
    current_ctc: str = ""
    total_experience: str = ""
    current_company: str = ""
    current_designation: str = ""


class CandidateEducationRequest(BaseModel):
    education_level: str = ""
    degree: str = ""
    field_of_study: str = ""
    university: str = ""
    passing_year: str = ""
    currently_attending: bool = False


class CandidateSkillsRequest(BaseModel):
    skills: list[str] = []


class CandidateProfileSummaryRequest(BaseModel):
    summary: str = ""


class WorkExperienceItem(BaseModel):
    company: str = ""
    role: str = ""
    start_month: str = ""
    start_year: str = ""
    end_month: str = ""
    end_year: str = ""
    is_current: bool = False
    description: str = ""


class EducationItem(BaseModel):
    level: str = ""
    degree: str = ""
    field_of_study: str = ""
    university: str = ""
    passing_year: str = ""
    currently_attending: bool = False
    percentage_cgpa: str = ""


class CertificateItem(BaseModel):
    name: str = ""
    issuer: str = ""
    issue_year: str = ""
    expiry_year: str = ""
    url: str = ""


class ReferenceItem(BaseModel):
    name: str = ""
    company: str = ""
    role: str = ""
    email: str = ""
    phone: str = ""


class AchievementItem(BaseModel):
    title: str = ""
    description: str = ""
    year: str = ""


class TravelInfoRequest(BaseModel):
    has_passport: bool = False
    willing_to_travel: str = ""


class SocialLinksRequest(BaseModel):
    linkedin: str = ""
    github: str = ""
    twitter: str = ""
    website: str = ""
    instagram: str = ""


class CandidateBasicInfoRequest(BaseModel):
    name: str = ""
    current_designation: str = ""
    current_location: str = ""


class CandidateProfileResponse(BaseModel):
    id: int
    name: str
    phone: str
    email: str
    gender: str
    experience_type: str
    profile_method: str
    preferred_departments: str
    preferred_job_titles: str
    preferred_locations: str
    preferred_industries: str
    preferred_sub_industries: str
    education_level: str
    degree: str
    field_of_study: str
    university: str
    passing_year: str
    currently_attending: bool
    skills: str
    resume_url: str
    current_location: str
    date_of_birth: str
    current_ctc: str
    total_experience: str
    current_company: str
    current_designation: str
    registration_step: int
    is_registered: bool
    # Extended profile sections
    profile_summary: str
    work_experiences: list
    educations: list
    certificates: list
    references_data: list
    achievements_data: list
    has_passport: bool
    willing_to_travel: str
    social_links: dict
    profile_completion: int
    pending_sections: list

    class Config:
        from_attributes = True


# ---------------------------------------------------------------------------
# Candidate endpoints
# ---------------------------------------------------------------------------

@app.post("/api/candidate/check-phone")
async def candidate_check_phone(body: CandidatePhoneCheck, db: AsyncSession = Depends(get_db)):
    phone = _normalise_phone(body.phone)
    if len(phone) != 10:
        raise HTTPException(status_code=400, detail="Enter a valid 10-digit mobile number.")
    result = await db.execute(select(Candidate).where(Candidate.phone == phone))
    candidate = result.scalar_one_or_none()
    if candidate:
        return {"exists": True, "name": candidate.name}
    return {"exists": False}


@app.post("/api/candidate/quick-login", response_model=TokenResponse)
async def candidate_quick_login(body: CandidatePhoneCheck, db: AsyncSession = Depends(get_db)):
    phone = _normalise_phone(body.phone)
    result = await db.execute(select(Candidate).where(Candidate.phone == phone))
    candidate = result.scalar_one_or_none()
    if not candidate:
        raise HTTPException(status_code=404, detail="No account found for this mobile number.")
    token = create_access_token(
        {"sub": phone, "type": "candidate", "name": candidate.name},
        timedelta(minutes=settings.access_token_expire_minutes),
    )
    return TokenResponse(access_token=token, user_type="candidate", name=candidate.name)


@app.post("/api/candidate/register", response_model=TokenResponse, status_code=status.HTTP_201_CREATED)
@rate_limit("10/hour")
async def candidate_register(request: Request, body: CandidateRegisterRequest, db: AsyncSession = Depends(get_db)):
    _ = request  # consumed by @rate_limit
    phone = _normalise_phone(body.phone)
    if len(phone) != 10:
        raise HTTPException(status_code=400, detail="Enter a valid 10-digit mobile number.")
    existing = await db.scalar(select(Candidate.id).where(Candidate.phone == phone))
    if existing:
        raise HTTPException(status_code=409, detail="An account with this phone number already exists.")
    candidate = Candidate(
        name=body.name.strip(),
        phone=phone,
        email=body.email.strip().lower(),
        gender=body.gender.strip(),
        registration_step=2,
    )
    db.add(candidate)
    await db.commit()
    await db.refresh(candidate)
    token = create_access_token(
        {"sub": phone, "type": "candidate", "name": candidate.name},
        timedelta(minutes=settings.access_token_expire_minutes),
    )
    return TokenResponse(access_token=token, user_type="candidate", name=candidate.name)


@app.put("/api/candidate/profile/preferences")
async def candidate_save_preferences(
    body: CandidatePreferencesRequest,
    phone: str = Depends(get_candidate_phone),
    db: AsyncSession = Depends(get_db),
):
    result = await db.execute(select(Candidate).where(Candidate.phone == phone))
    candidate = result.scalar_one_or_none()
    if not candidate:
        raise HTTPException(status_code=404, detail="Candidate not found.")
    candidate.preferred_departments = ",".join(body.departments)
    candidate.preferred_job_titles = ",".join(body.job_titles)
    candidate.preferred_locations = ",".join(body.locations)
    candidate.preferred_industries = ",".join(body.industries)
    candidate.preferred_sub_industries = ",".join(body.sub_industries)
    if candidate.registration_step < 3:
        candidate.registration_step = 3
    await db.commit()
    return {"message": "Preferences saved."}


@app.put("/api/candidate/profile/experience")
async def candidate_save_experience(
    body: CandidateExperienceRequest,
    phone: str = Depends(get_candidate_phone),
    db: AsyncSession = Depends(get_db),
):
    result = await db.execute(select(Candidate).where(Candidate.phone == phone))
    candidate = result.scalar_one_or_none()
    if not candidate:
        raise HTTPException(status_code=404, detail="Candidate not found.")
    candidate.experience_type = body.experience_type
    candidate.profile_method = body.profile_method
    if candidate.registration_step < 4:
        candidate.registration_step = 4
    await db.commit()
    return {"message": "Experience type saved."}


@app.put("/api/candidate/profile/personal")
async def candidate_save_personal(
    body: CandidatePersonalRequest,
    phone: str = Depends(get_candidate_phone),
    db: AsyncSession = Depends(get_db),
):
    result = await db.execute(select(Candidate).where(Candidate.phone == phone))
    candidate = result.scalar_one_or_none()
    if not candidate:
        raise HTTPException(status_code=404, detail="Candidate not found.")
    candidate.date_of_birth = body.date_of_birth
    candidate.current_location = body.current_location
    candidate.current_ctc = body.current_ctc
    candidate.total_experience = body.total_experience
    if candidate.registration_step < 5:
        candidate.registration_step = 5
    await db.commit()
    return {"message": "Personal details saved."}


@app.put("/api/candidate/profile/work")
async def candidate_save_work(
    body: CandidatePersonalRequest,
    phone: str = Depends(get_candidate_phone),
    db: AsyncSession = Depends(get_db),
):
    result = await db.execute(select(Candidate).where(Candidate.phone == phone))
    candidate = result.scalar_one_or_none()
    if not candidate:
        raise HTTPException(status_code=404, detail="Candidate not found.")
    candidate.current_company = body.current_company
    candidate.current_designation = body.current_designation
    if candidate.registration_step < 6:
        candidate.registration_step = 6
    await db.commit()
    return {"message": "Work experience saved."}


@app.put("/api/candidate/profile/education")
async def candidate_save_education(
    body: CandidateEducationRequest,
    phone: str = Depends(get_candidate_phone),
    db: AsyncSession = Depends(get_db),
):
    result = await db.execute(select(Candidate).where(Candidate.phone == phone))
    candidate = result.scalar_one_or_none()
    if not candidate:
        raise HTTPException(status_code=404, detail="Candidate not found.")
    candidate.education_level = body.education_level
    candidate.degree = body.degree
    candidate.field_of_study = body.field_of_study
    candidate.university = body.university
    candidate.passing_year = body.passing_year
    candidate.currently_attending = body.currently_attending
    if candidate.registration_step < 7:
        candidate.registration_step = 7
    await db.commit()
    return {"message": "Education saved."}


@app.put("/api/candidate/profile/skills")
async def candidate_save_skills(
    body: CandidateSkillsRequest,
    phone: str = Depends(get_candidate_phone),
    db: AsyncSession = Depends(get_db),
):
    result = await db.execute(select(Candidate).where(Candidate.phone == phone))
    candidate = result.scalar_one_or_none()
    if not candidate:
        raise HTTPException(status_code=404, detail="Candidate not found.")
    candidate.skills = ",".join(body.skills)
    if candidate.registration_step < 9:
        candidate.registration_step = 9
    await db.commit()
    return {"message": "Skills saved."}


@app.post("/api/candidate/profile/complete")
async def candidate_complete_profile(
    phone: str = Depends(get_candidate_phone),
    db: AsyncSession = Depends(get_db),
):
    result = await db.execute(select(Candidate).where(Candidate.phone == phone))
    candidate = result.scalar_one_or_none()
    if not candidate:
        raise HTTPException(status_code=404, detail="Candidate not found.")
    candidate.is_registered = True
    candidate.registration_step = 9
    await db.commit()
    return {"message": "Profile completed."}


@app.get("/api/candidate/profile", response_model=CandidateProfileResponse)
async def candidate_get_profile(
    phone: str = Depends(get_candidate_phone),
    db: AsyncSession = Depends(get_db),
):
    import json
    result = await db.execute(select(Candidate).where(Candidate.phone == phone))
    candidate = result.scalar_one_or_none()
    if not candidate:
        raise HTTPException(status_code=404, detail="Candidate not found.")

    def _safe_json_list(val: str, default_val: str = "[]") -> list:
        try:
            parsed = json.loads(val or default_val)
            return parsed if isinstance(parsed, list) else []
        except Exception:
            return []

    def _safe_json_dict(val: str) -> dict:
        try:
            parsed = json.loads(val or "{}")
            return parsed if isinstance(parsed, dict) else {}
        except Exception:
            return {}

    return CandidateProfileResponse(
        id=candidate.id,
        name=candidate.name,
        phone=candidate.phone,
        email=candidate.email,
        gender=candidate.gender,
        experience_type=candidate.experience_type,
        profile_method=candidate.profile_method,
        preferred_departments=candidate.preferred_departments,
        preferred_job_titles=candidate.preferred_job_titles,
        preferred_locations=candidate.preferred_locations,
        preferred_industries=candidate.preferred_industries,
        preferred_sub_industries=candidate.preferred_sub_industries,
        education_level=candidate.education_level,
        degree=candidate.degree,
        field_of_study=candidate.field_of_study,
        university=candidate.university,
        passing_year=candidate.passing_year,
        currently_attending=candidate.currently_attending,
        skills=candidate.skills,
        resume_url=candidate.resume_url,
        current_location=candidate.current_location,
        date_of_birth=candidate.date_of_birth,
        current_ctc=candidate.current_ctc,
        total_experience=candidate.total_experience,
        current_company=candidate.current_company,
        current_designation=candidate.current_designation,
        registration_step=candidate.registration_step,
        is_registered=candidate.is_registered,
        profile_summary=getattr(candidate, "profile_summary", ""),
        work_experiences=_safe_json_list(getattr(candidate, "work_experiences", "[]")),
        educations=_safe_json_list(getattr(candidate, "educations", "[]")),
        certificates=_safe_json_list(getattr(candidate, "certificates", "[]")),
        references_data=_safe_json_list(getattr(candidate, "references_data", "[]")),
        achievements_data=_safe_json_list(getattr(candidate, "achievements_data", "[]")),
        has_passport=getattr(candidate, "has_passport", False),
        willing_to_travel=getattr(candidate, "willing_to_travel", ""),
        social_links=_safe_json_dict(getattr(candidate, "social_links", "{}")),
        profile_completion=_candidate_completion(candidate),
        pending_sections=_candidate_pending_sections(candidate),
    )


# ---------------------------------------------------------------------------
# Candidate dashboard
# ---------------------------------------------------------------------------

def _candidate_completion(c: Candidate) -> int:
    import json
    score = 0
    # Basic info: 10%
    if c.name: score += 4
    if c.email: score += 3
    if c.gender: score += 3
    # Contact: 5%
    if c.phone: score += 3
    if c.current_location: score += 2
    # Preferences: 11%
    if c.preferred_departments: score += 4
    if c.preferred_industries: score += 4
    if c.preferred_job_titles: score += 3
    # Career: 5%
    if c.experience_type: score += 3
    if c.current_designation: score += 2
    # Skills: 8%
    if c.skills: score += 8
    # Profile sections (matching the pending list)
    if c.resume_url: score += 15
    if getattr(c, "profile_summary", ""): score += 4
    # Work experience: 15%
    try:
        we = json.loads(getattr(c, "work_experiences", "[]") or "[]")
        if we: score += 15
        elif c.current_company: score += 7
    except Exception: pass
    # Education: 10%
    try:
        edus = json.loads(getattr(c, "educations", "[]") or "[]")
        if edus: score += 10
        elif c.education_level: score += 10
    except Exception: pass
    # Certs: 5%
    try:
        if json.loads(getattr(c, "certificates", "[]") or "[]"): score += 5
    except Exception: pass
    # References: 5%
    try:
        if json.loads(getattr(c, "references_data", "[]") or "[]"): score += 5
    except Exception: pass
    # Achievements: 2%
    try:
        if json.loads(getattr(c, "achievements_data", "[]") or "[]"): score += 2
    except Exception: pass
    # Travel: 3%
    if getattr(c, "has_passport", False) or getattr(c, "willing_to_travel", ""): score += 3
    # Social: 2%
    try:
        sl = json.loads(getattr(c, "social_links", "{}") or "{}")
        if any(sl.values()): score += 2
    except Exception: pass
    return min(score, 100)


def _candidate_pending_sections(c: Candidate) -> list[dict]:
    """Return list of incomplete sections with their % gain."""
    import json
    pending = []
    if not c.resume_url:
        pending.append({"section": "Resume", "gain": 15})
    if not getattr(c, "profile_summary", ""):
        pending.append({"section": "Profile Summary", "gain": 4})
    try:
        we = json.loads(getattr(c, "work_experiences", "[]") or "[]")
        if not we and not c.current_company:
            pending.append({"section": "Work Experience", "gain": 15})
    except Exception:
        pending.append({"section": "Work Experience", "gain": 15})
    try:
        edus = json.loads(getattr(c, "educations", "[]") or "[]")
        if not edus and not c.education_level:
            pending.append({"section": "Education", "gain": 10})
    except Exception:
        pending.append({"section": "Education", "gain": 10})
    try:
        if not json.loads(getattr(c, "certificates", "[]") or "[]"):
            pending.append({"section": "Certificates & Patents", "gain": 5})
    except Exception:
        pending.append({"section": "Certificates & Patents", "gain": 5})
    try:
        if not json.loads(getattr(c, "references_data", "[]") or "[]"):
            pending.append({"section": "References", "gain": 5})
    except Exception:
        pending.append({"section": "References", "gain": 5})
    try:
        if not json.loads(getattr(c, "achievements_data", "[]") or "[]"):
            pending.append({"section": "Achievements", "gain": 2})
    except Exception:
        pending.append({"section": "Achievements", "gain": 2})
    if not getattr(c, "has_passport", False) and not getattr(c, "willing_to_travel", ""):
        pending.append({"section": "Travel Information", "gain": 3})
    try:
        sl = json.loads(getattr(c, "social_links", "{}") or "{}")
        if not any(sl.values()):
            pending.append({"section": "Social Links", "gain": 2})
    except Exception:
        pending.append({"section": "Social Links", "gain": 2})
    return pending


@app.get("/api/candidate/dashboard/stats")
async def candidate_dashboard_stats(
    phone: str = Depends(get_candidate_phone),
    db: AsyncSession = Depends(get_db),
):
    c = (await db.execute(select(Candidate).where(Candidate.phone == phone))).scalar_one_or_none()
    if not c:
        raise HTTPException(status_code=404, detail="Candidate not found.")

    # Count suggested jobs matching the candidate's preferences
    from sqlalchemy import or_, func as sqlfunc
    cond = []
    if c.preferred_industries:
        for ind in [v.strip() for v in c.preferred_industries.split(",") if v.strip()]:
            cond.append(Employer.industry.ilike(f"%{ind}%"))
    if c.preferred_departments:
        for dept in [v.strip() for v in c.preferred_departments.split(",") if v.strip()]:
            cond.append(Job.category.ilike(f"%{dept}%"))
    q = select(sqlfunc.count(Job.id)).select_from(Job).join(Employer, Job.employer_id == Employer.id).where(Job.status == "Active")
    if cond:
        q = q.where(or_(*cond))
    suggested_count = await db.scalar(q) or 0

    from sqlalchemy import func as sqlfunc
    saved_count = await db.scalar(select(sqlfunc.count(SavedJob.id)).where(SavedJob.candidate_id == c.id)) or 0
    applied_count = await db.scalar(select(sqlfunc.count(JobApplication.id)).where(JobApplication.candidate_id == c.id)) or 0

    return {
        "suggested_jobs": int(suggested_count),
        "applied_jobs": int(applied_count),
        "saved_jobs": int(saved_count),
        "upcoming_interviews": 0,
        "profile_completion": _candidate_completion(c),
        "pending_sections": _candidate_pending_sections(c),
        "name": c.name,
        "current_designation": c.current_designation,
        "email": c.email,
        "phone": c.phone,
        "skills": c.skills,
        "is_registered": c.is_registered,
    }


@app.get("/api/candidate/suggested-jobs")
async def candidate_suggested_jobs(
    limit: int = 9,
    phone: str = Depends(get_candidate_phone),
    db: AsyncSession = Depends(get_db),
):
    from sqlalchemy import or_
    c = (await db.execute(select(Candidate).where(Candidate.phone == phone))).scalar_one_or_none()
    if not c:
        raise HTTPException(status_code=404, detail="Candidate not found.")

    cond = []
    if c.preferred_industries:
        for ind in [v.strip() for v in c.preferred_industries.split(",") if v.strip()]:
            cond.append(Employer.industry.ilike(f"%{ind}%"))
    if c.preferred_departments:
        for dept in [v.strip() for v in c.preferred_departments.split(",") if v.strip()]:
            cond.append(Job.category.ilike(f"%{dept}%"))
    if c.skills:
        for skill in [v.strip() for v in c.skills.split(",") if v.strip()]:
            cond.append(Job.skills.ilike(f"%{skill}%"))

    q = (
        select(Job, Employer)
        .join(Employer, Job.employer_id == Employer.id)
        .where(Job.status == "Active")
    )
    if cond:
        q = q.where(or_(*cond))
    rows = (await db.execute(q.order_by(Job.created_at.desc()).limit(limit))).all()

    return [
        {
            "id": j.id,
            "title": j.title,
            "location": j.location,
            "job_type": j.job_type,
            "experience": getattr(j, "experience", ""),
            "salary_min": j.salary_min,
            "salary_max": j.salary_max,
            "salary_type": getattr(j, "salary_type", "Monthly"),
            "company_name": e.company,
            "company_logo": getattr(e, "logo_image", ""),
            "industry": e.industry,
        }
        for j, e in rows
    ]


@app.get("/api/candidate/top-companies")
async def candidate_top_companies(
    limit: int = 8,
    db: AsyncSession = Depends(get_db),
):
    from sqlalchemy import func as sqlfunc
    rows = (await db.execute(
        select(Employer, sqlfunc.count(Job.id).label("job_count"))
        .join(Job, Job.employer_id == Employer.id)
        .where(Job.status == "Active")
        .group_by(Employer.id)
        .order_by(sqlfunc.count(Job.id).desc())
        .limit(limit)
    )).all()
    return [
        {
            "id": e.id,
            "company": e.company,
            "logo": getattr(e, "logo_image", ""),
            "industry": e.industry,
            "job_count": count,
        }
        for e, count in rows
    ]


@app.put("/api/candidate/profile/basic-info")
async def candidate_update_basic_info(
    body: CandidateBasicInfoRequest,
    phone: str = Depends(get_candidate_phone),
    db: AsyncSession = Depends(get_db),
):
    result = await db.execute(select(Candidate).where(Candidate.phone == phone))
    candidate = result.scalar_one_or_none()
    if not candidate:
        raise HTTPException(status_code=404, detail="Candidate not found.")
    if body.name.strip():
        candidate.name = body.name.strip()
    candidate.current_designation = body.current_designation.strip()
    candidate.current_location = body.current_location.strip()
    await db.commit()
    return {"message": "Basic info updated."}


@app.put("/api/candidate/profile/summary")
async def candidate_update_summary(
    body: CandidateProfileSummaryRequest,
    phone: str = Depends(get_candidate_phone),
    db: AsyncSession = Depends(get_db),
):
    result = await db.execute(select(Candidate).where(Candidate.phone == phone))
    candidate = result.scalar_one_or_none()
    if not candidate:
        raise HTTPException(status_code=404, detail="Candidate not found.")
    candidate.profile_summary = body.summary
    await db.commit()
    return {"message": "Profile summary updated."}


@app.put("/api/candidate/profile/work-experiences")
async def candidate_update_work_experiences(
    body: list[WorkExperienceItem],
    phone: str = Depends(get_candidate_phone),
    db: AsyncSession = Depends(get_db),
):
    import json
    result = await db.execute(select(Candidate).where(Candidate.phone == phone))
    candidate = result.scalar_one_or_none()
    if not candidate:
        raise HTTPException(status_code=404, detail="Candidate not found.")
    candidate.work_experiences = json.dumps([item.model_dump() for item in body])
    await db.commit()
    return {"message": "Work experiences updated."}


@app.put("/api/candidate/profile/educations")
async def candidate_update_educations(
    body: list[EducationItem],
    phone: str = Depends(get_candidate_phone),
    db: AsyncSession = Depends(get_db),
):
    import json
    result = await db.execute(select(Candidate).where(Candidate.phone == phone))
    candidate = result.scalar_one_or_none()
    if not candidate:
        raise HTTPException(status_code=404, detail="Candidate not found.")
    candidate.educations = json.dumps([item.model_dump() for item in body])
    await db.commit()
    return {"message": "Educations updated."}


@app.put("/api/candidate/profile/certificates")
async def candidate_update_certificates(
    body: list[CertificateItem],
    phone: str = Depends(get_candidate_phone),
    db: AsyncSession = Depends(get_db),
):
    import json
    result = await db.execute(select(Candidate).where(Candidate.phone == phone))
    candidate = result.scalar_one_or_none()
    if not candidate:
        raise HTTPException(status_code=404, detail="Candidate not found.")
    candidate.certificates = json.dumps([item.model_dump() for item in body])
    await db.commit()
    return {"message": "Certificates updated."}


@app.put("/api/candidate/profile/references")
async def candidate_update_references(
    body: list[ReferenceItem],
    phone: str = Depends(get_candidate_phone),
    db: AsyncSession = Depends(get_db),
):
    import json
    result = await db.execute(select(Candidate).where(Candidate.phone == phone))
    candidate = result.scalar_one_or_none()
    if not candidate:
        raise HTTPException(status_code=404, detail="Candidate not found.")
    candidate.references_data = json.dumps([item.model_dump() for item in body])
    await db.commit()
    return {"message": "References updated."}


@app.put("/api/candidate/profile/achievements")
async def candidate_update_achievements(
    body: list[AchievementItem],
    phone: str = Depends(get_candidate_phone),
    db: AsyncSession = Depends(get_db),
):
    import json
    result = await db.execute(select(Candidate).where(Candidate.phone == phone))
    candidate = result.scalar_one_or_none()
    if not candidate:
        raise HTTPException(status_code=404, detail="Candidate not found.")
    candidate.achievements_data = json.dumps([item.model_dump() for item in body])
    await db.commit()
    return {"message": "Achievements updated."}


@app.put("/api/candidate/profile/travel")
async def candidate_update_travel(
    body: TravelInfoRequest,
    phone: str = Depends(get_candidate_phone),
    db: AsyncSession = Depends(get_db),
):
    result = await db.execute(select(Candidate).where(Candidate.phone == phone))
    candidate = result.scalar_one_or_none()
    if not candidate:
        raise HTTPException(status_code=404, detail="Candidate not found.")
    candidate.has_passport = body.has_passport
    candidate.willing_to_travel = body.willing_to_travel
    await db.commit()
    return {"message": "Travel information updated."}


@app.put("/api/candidate/profile/social-links")
async def candidate_update_social_links(
    body: SocialLinksRequest,
    phone: str = Depends(get_candidate_phone),
    db: AsyncSession = Depends(get_db),
):
    import json
    result = await db.execute(select(Candidate).where(Candidate.phone == phone))
    candidate = result.scalar_one_or_none()
    if not candidate:
        raise HTTPException(status_code=404, detail="Candidate not found.")
    candidate.social_links = json.dumps({
        "linkedin": body.linkedin,
        "github": body.github,
        "twitter": body.twitter,
        "website": body.website,
        "instagram": body.instagram,
    })
    await db.commit()
    return {"message": "Social links updated."}


@app.post("/api/candidate/upload/resume")
async def candidate_upload_resume(
    file: UploadFile = File(...),
    phone: str = Depends(get_candidate_phone),
    db: AsyncSession = Depends(get_db),
):
    allowed_types = {
        "application/pdf",
        "application/msword",
        "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
    }
    if (file.content_type or "") not in allowed_types:
        raise HTTPException(status_code=400, detail="Only PDF, DOC, or DOCX files are allowed.")
    result = await db.execute(select(Candidate).where(Candidate.phone == phone))
    candidate = result.scalar_one_or_none()
    if not candidate:
        raise HTTPException(status_code=404, detail="Candidate not found.")
    raw_name = file.filename or "resume"
    ext = raw_name.rsplit(".", 1)[-1].lower() if "." in raw_name else "pdf"
    candidate_dir = UPLOAD_DIR / f"candidate_{candidate.id}"
    candidate_dir.mkdir(exist_ok=True)
    dest = candidate_dir / f"resume.{ext}"
    content = await file.read()
    dest.write_bytes(content)
    url = f"/uploads/candidate_{candidate.id}/resume.{ext}"
    candidate.resume_url = url
    if candidate.registration_step < 8:
        candidate.registration_step = 8
    await db.commit()
    return {"url": url}


# ---------------------------------------------------------------------------
# Employer notifications
# ---------------------------------------------------------------------------

@app.get("/api/employer/notifications")
async def get_notifications(
    limit: int = 30,
    employer_email: str = Depends(get_employer_email),
    db: AsyncSession = Depends(get_db),
):
    result = await db.execute(select(Employer).where(Employer.email == employer_email))
    employer = result.scalar_one_or_none()
    if not employer:
        raise HTTPException(status_code=404, detail="Employer not found.")
    rows = (await db.execute(
        select(Notification)
        .where(Notification.employer_id == employer.id)
        .order_by(Notification.created_at.desc())
        .limit(limit)
    )).scalars().all()
    return [
        {
            "id": n.id,
            "type": n.type,
            "title": n.title,
            "message": n.message,
            "is_read": n.is_read,
            "reference_id": n.reference_id,
            "created_at": n.created_at.isoformat(),
        }
        for n in rows
    ]


@app.get("/api/employer/notifications/unread-count")
async def unread_notification_count(
    employer_email: str = Depends(get_employer_email),
    db: AsyncSession = Depends(get_db),
):
    from sqlalchemy import func as sqlfunc
    result = await db.execute(select(Employer).where(Employer.email == employer_email))
    employer = result.scalar_one_or_none()
    if not employer:
        raise HTTPException(status_code=404, detail="Employer not found.")
    count = await db.scalar(
        select(sqlfunc.count(Notification.id))
        .where(Notification.employer_id == employer.id, Notification.is_read == False)  # noqa: E712
    ) or 0
    return {"unread_count": int(count)}


@app.put("/api/employer/notifications/read-all", status_code=200)
async def mark_all_notifications_read(
    employer_email: str = Depends(get_employer_email),
    db: AsyncSession = Depends(get_db),
):
    result = await db.execute(select(Employer).where(Employer.email == employer_email))
    employer = result.scalar_one_or_none()
    if not employer:
        raise HTTPException(status_code=404, detail="Employer not found.")
    rows = (await db.execute(
        select(Notification).where(Notification.employer_id == employer.id, Notification.is_read == False)  # noqa: E712
    )).scalars().all()
    for n in rows:
        n.is_read = True
    await db.commit()
    return {"message": f"Marked {len(rows)} notifications as read."}


@app.put("/api/employer/notifications/{notification_id}/read", status_code=200)
async def mark_notification_read(
    notification_id: int,
    employer_email: str = Depends(get_employer_email),
    db: AsyncSession = Depends(get_db),
):
    result = await db.execute(select(Employer).where(Employer.email == employer_email))
    employer = result.scalar_one_or_none()
    if not employer:
        raise HTTPException(status_code=404, detail="Employer not found.")
    notif = await db.scalar(
        select(Notification).where(Notification.id == notification_id, Notification.employer_id == employer.id)
    )
    if notif:
        notif.is_read = True
        await db.commit()
    return {"message": "Marked as read."}


# ---------------------------------------------------------------------------
# Candidate onboarding
# ---------------------------------------------------------------------------

class OnboardRequest(BaseModel):
    notes: str = ""


@app.post("/api/employer/applications/{application_id}/onboard")
async def onboard_candidate(
    application_id: int,
    body: OnboardRequest,
    employer_email: str = Depends(get_employer_email),
    db: AsyncSession = Depends(get_db),
):
    employer = (await db.execute(select(Employer).where(Employer.email == employer_email))).scalar_one_or_none()
    if not employer:
        raise HTTPException(404, "Employer not found.")

    app_row = (await db.execute(
        select(JobApplication).join(Job, JobApplication.job_id == Job.id)
        .where(JobApplication.id == application_id, Job.employer_id == employer.id)
    )).scalar_one_or_none()
    if not app_row:
        raise HTTPException(404, "Application not found.")

    # Check if employer has access (applied to their job, or they've unlocked the profile)
    already_onboarded = await db.scalar(
        select(CandidateOnboarding).where(CandidateOnboarding.candidate_id == app_row.candidate_id)
    )
    if already_onboarded:
        if already_onboarded.employer_id == employer.id:
            return {"message": "Already onboarded.", "already": True, "onboarding_id": already_onboarded.id}
        raise HTTPException(409, "This candidate is already onboarded at another company.")

    onboarding = CandidateOnboarding(
        candidate_id=app_row.candidate_id,
        employer_id=employer.id,
        job_application_id=application_id,
        notes=body.notes.strip(),
    )
    db.add(onboarding)
    app_row.status = "Onboarded"
    await db.commit()
    await db.refresh(onboarding)
    return {"message": "Candidate onboarded successfully.", "onboarding_id": onboarding.id}


@app.delete("/api/employer/onboardings/{onboarding_id}", status_code=204)
async def remove_onboarding(
    onboarding_id: int,
    employer_email: str = Depends(get_employer_email),
    db: AsyncSession = Depends(get_db),
):
    employer = (await db.execute(select(Employer).where(Employer.email == employer_email))).scalar_one_or_none()
    if not employer:
        raise HTTPException(404, "Employer not found.")
    row = (await db.execute(
        select(CandidateOnboarding).where(
            CandidateOnboarding.id == onboarding_id,
            CandidateOnboarding.employer_id == employer.id,
        )
    )).scalar_one_or_none()
    if not row:
        raise HTTPException(404, "Onboarding record not found.")
    await db.delete(row)
    await db.commit()


@app.get("/api/employer/onboarded")
async def list_onboarded(
    employer_email: str = Depends(get_employer_email),
    db: AsyncSession = Depends(get_db),
):
    employer = (await db.execute(select(Employer).where(Employer.email == employer_email))).scalar_one_or_none()
    if not employer:
        raise HTTPException(404, "Employer not found.")

    rows = (await db.execute(
        select(CandidateOnboarding, Candidate)
        .join(Candidate, CandidateOnboarding.candidate_id == Candidate.id)
        .where(CandidateOnboarding.employer_id == employer.id)
        .order_by(CandidateOnboarding.onboarded_at.desc())
    )).all()

    result = []
    for ob, c in rows:
        result.append({
            "onboarding_id": ob.id,
            "candidate_id": c.id,
            "name": c.name,
            "email": c.email,
            "phone": f"+91-{c.phone}" if c.phone else "",
            "gender": c.gender,
            "current_designation": c.current_designation,
            "current_location": c.current_location,
            "experience_type": c.experience_type,
            "total_experience": c.total_experience,
            "skills": c.skills,
            "education_level": c.education_level,
            "resume_url": c.resume_url,
            "notes": ob.notes,
            "onboarded_at": ob.onboarded_at.strftime("%d/%m/%Y"),
            "job_application_id": ob.job_application_id,
        })
    return result


# ---------------------------------------------------------------------------
# Public contact form  (rate-limited: 5 submissions per hour per IP)
# ---------------------------------------------------------------------------

@app.post("/api/contact", status_code=201)
@rate_limit("5/hour")
async def submit_contact(
    request: Request,
    body: ContactRequest,
    db: AsyncSession = Depends(get_db),
):
    _ = request  # consumed by @rate_limit
    if not body.name.strip():
        raise HTTPException(status_code=400, detail="Name is required.")
    if not body.message.strip():
        raise HTTPException(status_code=400, detail="Message is required.")

    allowed_subjects = {"General", "Technical Support", "Billing", "Partnership", "Other"}
    subject = body.subject if body.subject in allowed_subjects else "General"

    phone = body.phone.strip().lstrip("+").removeprefix("91") if body.phone else ""

    msg = ContactMessage(
        name=body.name.strip(),
        email=str(body.email).lower().strip(),
        phone=phone,
        subject=subject,
        message=body.message.strip(),
    )
    db.add(msg)
    await db.commit()
    return {"message": "Thank you for reaching out! We'll get back to you within 24 hours."}


# ---------------------------------------------------------------------------
# Delete candidate account
# ---------------------------------------------------------------------------

@app.delete("/api/candidate/account", status_code=204)
async def delete_candidate_account(
    phone: str = Depends(get_candidate_phone),
    db: AsyncSession = Depends(get_db),
):
    c = (await db.execute(select(Candidate).where(Candidate.phone == phone))).scalar_one_or_none()
    if not c:
        raise HTTPException(status_code=404, detail="Candidate not found.")
    candidate_dir = UPLOAD_DIR / f"candidate_{c.id}"
    if candidate_dir.exists():
        shutil.rmtree(str(candidate_dir), ignore_errors=True)
    await db.delete(c)
    await db.commit()


# ---------------------------------------------------------------------------
# Save / apply to jobs
# ---------------------------------------------------------------------------

@app.post("/api/candidate/jobs/{job_id}/save", status_code=200)
async def toggle_save_job(
    job_id: int,
    phone: str = Depends(get_candidate_phone),
    db: AsyncSession = Depends(get_db),
):
    c = await db.scalar(select(Candidate).where(Candidate.phone == phone))
    if not c:
        raise HTTPException(404, "Candidate not found.")
    existing = await db.scalar(
        select(SavedJob).where(SavedJob.candidate_id == c.id, SavedJob.job_id == job_id)
    )
    if existing:
        await db.delete(existing)
        await db.commit()
        return {"saved": False}
    db.add(SavedJob(candidate_id=c.id, job_id=job_id))
    await db.commit()
    return {"saved": True}


@app.get("/api/candidate/saved-jobs")
async def get_saved_jobs(
    phone: str = Depends(get_candidate_phone),
    db: AsyncSession = Depends(get_db),
):
    c = await db.scalar(select(Candidate).where(Candidate.phone == phone))
    if not c:
        raise HTTPException(404, "Not found.")
    rows = (await db.execute(
        select(Job, Employer, SavedJob)
        .join(Employer, Job.employer_id == Employer.id)
        .join(SavedJob, SavedJob.job_id == Job.id)
        .where(SavedJob.candidate_id == c.id)
        .order_by(SavedJob.created_at.desc())
    )).all()
    return [
        {
            "id": j.id, "title": j.title, "location": j.location,
            "job_type": j.job_type, "experience": getattr(j, "experience", ""),
            "salary_min": j.salary_min, "salary_max": j.salary_max,
            "salary_type": getattr(j, "salary_type", "Monthly"),
            "company_name": e.company, "company_logo": getattr(e, "logo_image", ""),
            "industry": e.industry, "saved_at": sv.created_at.strftime("%d/%m/%Y"),
        }
        for j, e, sv in rows
    ]


@app.post("/api/candidate/jobs/{job_id}/apply", status_code=200)
async def apply_to_job(
    job_id: int,
    phone: str = Depends(get_candidate_phone),
    db: AsyncSession = Depends(get_db),
):
    c = await db.scalar(select(Candidate).where(Candidate.phone == phone))
    if not c:
        raise HTTPException(404, "Candidate not found.")
    existing = await db.scalar(
        select(JobApplication).where(JobApplication.candidate_id == c.id, JobApplication.job_id == job_id)
    )
    if existing:
        return {"applied": True, "already": True}

    job_app = JobApplication(candidate_id=c.id, job_id=job_id)
    db.add(job_app)
    await db.flush()  # assigns job_app.id before commit

    # Notify the employer
    job = await db.scalar(select(Job).where(Job.id == job_id))
    if job:
        db.add(Notification(
            employer_id=job.employer_id,
            type="new_application",
            title="New Application",
            message=f"{c.name} applied for your job posting '{job.title}'.",
            reference_id=job_app.id,
        ))

    await db.commit()
    return {"applied": True, "already": False}


@app.get("/api/candidate/applied-jobs")
async def get_applied_jobs(
    phone: str = Depends(get_candidate_phone),
    db: AsyncSession = Depends(get_db),
):
    c = await db.scalar(select(Candidate).where(Candidate.phone == phone))
    if not c:
        raise HTTPException(404, "Not found.")
    rows = (await db.execute(
        select(Job, Employer, JobApplication)
        .join(Employer, Job.employer_id == Employer.id)
        .join(JobApplication, JobApplication.job_id == Job.id)
        .where(JobApplication.candidate_id == c.id)
        .order_by(JobApplication.created_at.desc())
    )).all()
    return [
        {
            "id": j.id, "title": j.title, "location": j.location,
            "job_type": j.job_type, "experience": getattr(j, "experience", ""),
            "salary_min": j.salary_min, "salary_max": j.salary_max,
            "salary_type": getattr(j, "salary_type", "Monthly"),
            "company_name": e.company, "company_logo": getattr(e, "logo_image", ""),
            "industry": e.industry, "status": application.status,
            "applied_at": application.created_at.strftime("%d/%m/%Y"),
        }
        for j, e, application in rows
    ]


# ---------------------------------------------------------------------------
# Employer credits & Razorpay purchase
# ---------------------------------------------------------------------------

@app.get("/api/employer/credits")
async def get_employer_credits(
    employer_email: str = Depends(get_employer_email),
    db: AsyncSession = Depends(get_db),
):
    result = await db.execute(select(Employer).where(Employer.email == employer_email))
    employer = result.scalar_one_or_none()
    if not employer:
        raise HTTPException(status_code=404, detail="Employer not found.")
    return {
        "credits": employer.credits,
        "plan_name": employer.plan_name,
        "free_jobs_posted": employer.free_jobs_posted,
    }


@app.post("/api/employer/purchase/create-order")
async def create_purchase_order(
    body: CreateOrderRequest,
    employer_email: str = Depends(get_employer_email),
    db: AsyncSession = Depends(get_db),
):
    if _razorpay_client is None:
        raise HTTPException(status_code=503, detail="Payment service unavailable — razorpay package not installed.")

    # Detect unconfigured placeholder keys early
    if not settings.razorpay_key_id.startswith("rzp_"):
        raise HTTPException(
            status_code=503,
            detail=(
                "Razorpay API keys are not configured. "
                "Create backend/.env with RAZORPAY_KEY_ID and RAZORPAY_KEY_SECRET, "
                "or set them as environment variables. "
                "Get your keys from https://dashboard.razorpay.com/app/keys"
            ),
        )

    plan = body.plan
    plan_config = PLANS.get(plan)
    if not plan_config:
        raise HTTPException(status_code=400, detail=f"Invalid plan. Choose from: {', '.join(PLANS.keys())}")

    result = await db.execute(select(Employer).where(Employer.email == employer_email))
    employer = result.scalar_one_or_none()
    if not employer:
        raise HTTPException(status_code=404, detail="Employer not found.")

    try:
        order = _razorpay_client.order.create({
            "amount": plan_config["amount_paise"],
            "currency": "INR",
            "receipt": f"order_{employer.id}_{plan}",
        })
    except Exception as exc:
        err = str(exc)
        if "Authentication" in err or "Unauthorized" in err or "401" in err:
            raise HTTPException(
                status_code=502,
                detail=(
                    "Razorpay authentication failed — your API keys are invalid. "
                    "Check RAZORPAY_KEY_ID and RAZORPAY_KEY_SECRET in backend/.env. "
                    "Get your test keys from https://dashboard.razorpay.com/app/keys"
                ),
            )
        raise HTTPException(status_code=502, detail=f"Failed to create payment order: {err}")

    purchase = PurchaseHistory(
        employer_id=employer.id,
        plan_name=plan,
        amount_paise=plan_config["amount_paise"],
        credits_added=plan_config["credits"],
        razorpay_order_id=order["id"],
        status="pending",
    )
    db.add(purchase)
    await db.commit()

    return {
        "order_id": order["id"],
        "amount": plan_config["amount_paise"],
        "currency": "INR",
        "key_id": settings.razorpay_key_id,
        "employer_name": employer.name,
        "employer_email": employer.email,
    }


@app.post("/api/employer/purchase/verify")
async def verify_purchase_payment(
    body: VerifyPaymentRequest,
    employer_email: str = Depends(get_employer_email),
    db: AsyncSession = Depends(get_db),
):
    if _razorpay_client is None:
        raise HTTPException(status_code=503, detail="Payment service unavailable")

    plan = body.plan
    plan_config = PLANS.get(plan)
    if not plan_config:
        raise HTTPException(status_code=400, detail="Invalid plan.")

    result = await db.execute(select(Employer).where(Employer.email == employer_email))
    employer = result.scalar_one_or_none()
    if not employer:
        raise HTTPException(status_code=404, detail="Employer not found.")

    try:
        _razorpay_client.utility.verify_payment_signature({
            "razorpay_order_id": body.razorpay_order_id,
            "razorpay_payment_id": body.razorpay_payment_id,
            "razorpay_signature": body.razorpay_signature,
        })
    except Exception:
        raise HTTPException(status_code=400, detail="Payment verification failed")

    # Add credits and update plan
    employer.credits += plan_config["credits"]
    employer.plan_name = plan

    # Update purchase history record
    ph_result = await db.execute(
        select(PurchaseHistory).where(
            PurchaseHistory.razorpay_order_id == body.razorpay_order_id,
            PurchaseHistory.employer_id == employer.id,
        )
    )
    purchase = ph_result.scalar_one_or_none()
    if purchase:
        purchase.status = "completed"
        purchase.razorpay_payment_id = body.razorpay_payment_id

    await db.commit()

    return {
        "success": True,
        "credits": employer.credits,
        "plan": employer.plan_name,
        "credits_added": plan_config["credits"],
    }


@app.get("/api/employer/purchase/history")
async def purchase_history(
    employer_email: str = Depends(get_employer_email),
    db: AsyncSession = Depends(get_db),
):
    result = await db.execute(select(Employer).where(Employer.email == employer_email))
    employer = result.scalar_one_or_none()
    if not employer:
        raise HTTPException(status_code=404, detail="Employer not found.")

    ph_result = await db.execute(
        select(PurchaseHistory)
        .where(PurchaseHistory.employer_id == employer.id)
        .order_by(PurchaseHistory.created_at.desc())
    )
    records = ph_result.scalars().all()
    return [
        {
            "id": r.id,
            "plan_name": r.plan_name,
            "amount_paise": r.amount_paise,
            "credits_added": r.credits_added,
            "razorpay_order_id": r.razorpay_order_id,
            "razorpay_payment_id": r.razorpay_payment_id,
            "status": r.status,
            "created_at": r.created_at.strftime("%d/%m/%Y %H:%M"),
        }
        for r in records
    ]


# ---------------------------------------------------------------------------
# Deduct credits (candidate unlock)
# ---------------------------------------------------------------------------

@app.post("/api/employer/credits/deduct-unlock")
async def deduct_unlock_credits(
    employer_email: str = Depends(get_employer_email),
    db: AsyncSession = Depends(get_db),
):
    """Deduct 30 credits to unlock 10 candidate details."""
    result = await db.execute(select(Employer).where(Employer.email == employer_email))
    employer = result.scalar_one_or_none()
    if not employer:
        raise HTTPException(status_code=404, detail="Employer not found.")
    if employer.credits < 30:
        raise HTTPException(status_code=402, detail="Insufficient credits. You need 30 credits to unlock 10 candidates.")
    employer.credits -= 30
    await db.commit()
    return {"credits": employer.credits}


# ---------------------------------------------------------------------------
# Employer applicants & resume database
# ---------------------------------------------------------------------------

def _build_candidate_dict(c: Candidate) -> dict:
    return {
        "id": c.id,
        "name": c.name,
        "email": c.email,
        "phone": "+91-" + c.phone if c.phone else "",
        "gender": c.gender,
        "current_designation": c.current_designation,
        "current_location": c.current_location,
        "experience_type": c.experience_type,
        "total_experience": c.total_experience,
        "skills": c.skills,
        "education_level": c.education_level,
        "degree": c.degree,
        "field_of_study": c.field_of_study,
        "resume_url": c.resume_url,
        "profile_completion": _candidate_completion(c),
    }


@app.get("/api/employer/applicants")
async def employer_applicants(
    employer_email: str = Depends(get_employer_email),
    db: AsyncSession = Depends(get_db),
):
    result = await db.execute(select(Employer).where(Employer.email == employer_email))
    employer = result.scalar_one_or_none()
    if not employer:
        raise HTTPException(status_code=404, detail="Employer not found.")

    rows = (await db.execute(
        select(JobApplication, Job, Candidate)
        .join(Job, JobApplication.job_id == Job.id)
        .join(Candidate, JobApplication.candidate_id == Candidate.id)
        .where(Job.employer_id == employer.id)
        .order_by(JobApplication.created_at.desc())
    )).all()

    # Build onboarded candidate set for this employer
    onboarded_ids = {
        row[0] for row in (await db.execute(
            select(CandidateOnboarding.candidate_id).where(CandidateOnboarding.employer_id == employer.id)
        )).all()
    }

    return [
        {
            "application_id": app.id,
            "job_id": job.id,
            "job_title": job.title,
            "applied_at": app.created_at.strftime("%d/%m/%Y"),
            "status": app.status,
            "is_onboarded": candidate.id in onboarded_ids,
            "candidate": _build_candidate_dict(candidate),
        }
        for app, job, candidate in rows
    ]


# ---------------------------------------------------------------------------
# Update application status
# ---------------------------------------------------------------------------

@app.put("/api/employer/applications/{application_id}/status")
async def update_application_status(
    application_id: int,
    body: ApplicationStatusRequest,
    employer_email: str = Depends(get_employer_email),
    db: AsyncSession = Depends(get_db),
):
    allowed_statuses = {"Applied", "Shortlisted", "Rejected", "Paused"}
    if body.status not in allowed_statuses:
        raise HTTPException(status_code=400, detail=f"Invalid status. Allowed: {', '.join(sorted(allowed_statuses))}")

    result = await db.execute(select(Employer).where(Employer.email == employer_email))
    employer = result.scalar_one_or_none()
    if not employer:
        raise HTTPException(status_code=404, detail="Employer not found.")

    app_result = await db.execute(
        select(JobApplication)
        .join(Job, JobApplication.job_id == Job.id)
        .where(JobApplication.id == application_id, Job.employer_id == employer.id)
    )
    application = app_result.scalar_one_or_none()
    if not application:
        raise HTTPException(status_code=404, detail="Application not found.")

    application.status = body.status
    await db.commit()
    return {"message": "Status updated.", "status": body.status}


# ---------------------------------------------------------------------------
# Schedule interview
# ---------------------------------------------------------------------------

@app.post("/api/employer/applications/{application_id}/schedule-interview")
async def schedule_interview(
    application_id: int,
    body: ScheduleInterviewRequest,
    employer_email: str = Depends(get_employer_email),
    db: AsyncSession = Depends(get_db),
):
    result = await db.execute(select(Employer).where(Employer.email == employer_email))
    employer = result.scalar_one_or_none()
    if not employer:
        raise HTTPException(status_code=404, detail="Employer not found.")

    app_result = await db.execute(
        select(JobApplication)
        .join(Job, JobApplication.job_id == Job.id)
        .where(JobApplication.id == application_id, Job.employer_id == employer.id)
    )
    application = app_result.scalar_one_or_none()
    if not application:
        raise HTTPException(status_code=404, detail="Application not found.")

    if employer.credits < 100:
        raise HTTPException(status_code=402, detail="Insufficient credits. Scheduling an interview costs 100 credits.")

    employer.credits -= 100

    interview = Interview(
        job_application_id=application_id,
        candidate_id=application.candidate_id,
        job_id=application.job_id,
        employer_id=employer.id,
        scheduled_date=body.scheduled_date,
        scheduled_time=body.scheduled_time,
        interview_type=body.interview_type,
        notes=body.notes,
        status="Scheduled",
    )
    db.add(interview)
    application.status = "Interview Scheduled"
    await db.flush()  # assigns interview.id

    # Fetch candidate name for notification message
    candidate = await db.scalar(select(Candidate).where(Candidate.id == application.candidate_id))
    job = await db.scalar(select(Job).where(Job.id == application.job_id))
    if candidate and job:
        time_str = f" at {body.scheduled_time}" if body.scheduled_time else ""
        db.add(Notification(
            employer_id=employer.id,
            type="interview_scheduled",
            title="Interview Scheduled",
            message=f'Interview with {candidate.name} for "{job.title}" on {body.scheduled_date}{time_str} ({body.interview_type}).',
            reference_id=interview.id,
        ))

    await db.commit()
    return {
        "message": "Interview scheduled.",
        "interview_id": interview.id,
        "credits_remaining": employer.credits,
    }


# ---------------------------------------------------------------------------
# Upcoming interviews
# ---------------------------------------------------------------------------

@app.post("/api/employer/candidates/{candidate_id}/schedule-interview")
async def schedule_interview_from_resume_db(
    candidate_id: int,
    body: ScheduleInterviewRequest,
    employer_email: str = Depends(get_employer_email),
    db: AsyncSession = Depends(get_db),
):
    """Schedule an interview with a candidate from the Resume Database (no application required).
    The employer must have unlocked this candidate (100-credit unlock) to use this endpoint.
    Costs an additional 100 credits for the interview scheduling.
    """
    employer = (await db.execute(select(Employer).where(Employer.email == employer_email))).scalar_one_or_none()
    if not employer:
        raise HTTPException(404, "Employer not found.")

    # Must have unlocked this candidate
    unlocked = await db.scalar(
        select(CandidateUnlock).where(
            CandidateUnlock.employer_id == employer.id,
            CandidateUnlock.candidate_id == candidate_id,
        )
    )
    if not unlocked:
        raise HTTPException(
            403,
            "You must unlock this candidate's profile (100 credits) before scheduling an interview."
        )

    candidate = await db.scalar(select(Candidate).where(Candidate.id == candidate_id))
    if not candidate:
        raise HTTPException(404, "Candidate not found.")

    if employer.credits < 100:
        raise HTTPException(402, "Insufficient credits. Scheduling an interview costs 100 credits.")

    employer.credits -= 100

    # Validate job_id belongs to this employer if provided
    if body.job_id is not None:
        job_check = await db.scalar(
            select(Job.id).where(Job.id == body.job_id, Job.employer_id == employer.id)
        )
        if not job_check:
            raise HTTPException(400, "Job not found or does not belong to your account.")

    interview = Interview(
        candidate_id=candidate_id,
        employer_id=employer.id,
        job_application_id=None,
        job_id=body.job_id,
        source="resume_db",
        scheduled_date=body.scheduled_date,
        scheduled_time=body.scheduled_time,
        interview_type=body.interview_type,
        notes=body.notes,
        status="Scheduled",
    )
    db.add(interview)

    # Notify employer (confirmation notification)
    db.add(Notification(
        employer_id=employer.id,
        type="interview_scheduled",
        title="Interview Scheduled",
        message=f"Interview with {candidate.name} scheduled on {body.scheduled_date}"
                + (f" at {body.scheduled_time}" if body.scheduled_time else "")
                + f" ({body.interview_type}).",
        reference_id=None,
    ))

    await db.commit()
    await db.refresh(interview)
    return {
        "message": "Interview scheduled successfully.",
        "interview_id": interview.id,
        "credits_remaining": employer.credits,
    }


@app.get("/api/employer/upcoming-interviews")
async def upcoming_interviews(
    employer_email: str = Depends(get_employer_email),
    db: AsyncSession = Depends(get_db),
):
    from datetime import date

    result = await db.execute(select(Employer).where(Employer.email == employer_email))
    employer = result.scalar_one_or_none()
    if not employer:
        raise HTTPException(status_code=404, detail="Employer not found.")

    today_str = date.today().isoformat()

    rows = (await db.execute(
        select(Interview, Candidate, Job)
        .join(Candidate, Interview.candidate_id == Candidate.id)
        .outerjoin(Job, Interview.job_id == Job.id)  # outerjoin: resume-DB interviews have no job
        .where(
            Interview.employer_id == employer.id,
            Interview.scheduled_date >= today_str,
            Interview.status == "Scheduled",
        )
        .order_by(Interview.scheduled_date.asc(), Interview.scheduled_time.asc())
    )).all()

    return [
        {
            "id": interview.id,
            "candidate_name": candidate.name,
            "job_title": job.title if job else "Resume Database",
            "scheduled_date": interview.scheduled_date,
            "scheduled_time": interview.scheduled_time,
            "interview_type": interview.interview_type,
            "notes": interview.notes,
            "application_id": interview.job_application_id,
        }
        for interview, candidate, job in rows
    ]


@app.get("/api/employer/resume-db")
async def employer_resume_db(
    page: int = 1,
    per_page: int = 9,
    search: str = "",
    experience: str = "",
    unlocked_only: bool = False,
    employer_email: str = Depends(get_employer_email),
    db: AsyncSession = Depends(get_db),
):
    from sqlalchemy import func as sqlfunc, or_

    result = await db.execute(select(Employer).where(Employer.email == employer_email))
    employer = result.scalar_one_or_none()
    if not employer:
        raise HTTPException(status_code=404, detail="Employer not found.")

    # Base filter
    base_q = select(Candidate).where(Candidate.is_registered == True)
    if search.strip():
        kw = f"%{search.strip()}%"
        base_q = base_q.where(
            or_(
                Candidate.name.ilike(kw),
                Candidate.skills.ilike(kw),
                Candidate.current_designation.ilike(kw),
                Candidate.preferred_departments.ilike(kw),
                Candidate.current_location.ilike(kw),
            )
        )
    if experience.strip():
        exp = experience.strip()
        if exp.lower() == "fresher":
            base_q = base_q.where(
                or_(Candidate.experience_type == "fresher", Candidate.total_experience.ilike("%fresher%"))
            )
        else:
            base_q = base_q.where(Candidate.total_experience.ilike(f"%{exp}%"))
    if unlocked_only:
        from sqlalchemy import exists as sa_exists
        base_q = base_q.where(
            sa_exists().where(
                CandidateUnlock.candidate_id == Candidate.id,
                CandidateUnlock.employer_id == employer.id,
            )
        )

    # Total count
    count_q = select(sqlfunc.count()).select_from(base_q.subquery())
    total = await db.scalar(count_q) or 0

    # Paginated rows
    candidates = (
        await db.execute(
            base_q.order_by(Candidate.created_at.desc())
            .offset((page - 1) * per_page)
            .limit(per_page)
        )
    ).scalars().all()

    # Unlock map (only for the current page's candidate ids)
    candidate_ids = [c.id for c in candidates]
    unlocked_ids: set[int] = set()
    if candidate_ids:
        unlocks_result = await db.execute(
            select(CandidateUnlock.candidate_id).where(
                CandidateUnlock.employer_id == employer.id,
                CandidateUnlock.candidate_id.in_(candidate_ids),
            )
        )
        unlocked_ids = {row[0] for row in unlocks_result.all()}

    output = []
    for c in candidates:
        is_unlocked = c.id in unlocked_ids
        skills_list = [s.strip() for s in c.skills.split(",") if s.strip()]
        skills_preview = ", ".join(skills_list[:3])
        output.append({
            "id": c.id,
            "name": c.name,
            "experience_type": c.experience_type,
            "total_experience": c.total_experience,
            "skills_preview": skills_preview,
            "profile_method": c.profile_method,
            "is_unlocked": is_unlocked,
            "email": c.email if is_unlocked else None,
            "phone": ("+91-" + c.phone if c.phone else "") if is_unlocked else None,
            "gender": c.gender if is_unlocked else None,
            "current_designation": c.current_designation if is_unlocked else None,
            "current_location": c.current_location if is_unlocked else None,
            "education_level": c.education_level if is_unlocked else None,
            "degree": c.degree if is_unlocked else None,
            "resume_url": c.resume_url if is_unlocked else None,
            "profile_completion": _candidate_completion(c) if is_unlocked else None,
        })

    return {
        "candidates": output,
        "total": int(total),
        "page": page,
        "per_page": per_page,
        "has_more": (page * per_page) < int(total),
    }


@app.post("/api/employer/candidates/{candidate_id}/unlock")
async def unlock_candidate(
    candidate_id: int,
    employer_email: str = Depends(get_employer_email),
    db: AsyncSession = Depends(get_db),
):
    result = await db.execute(select(Employer).where(Employer.email == employer_email))
    employer = result.scalar_one_or_none()
    if not employer:
        raise HTTPException(status_code=404, detail="Employer not found.")

    # Check already unlocked
    existing = await db.scalar(
        select(CandidateUnlock).where(
            CandidateUnlock.employer_id == employer.id,
            CandidateUnlock.candidate_id == candidate_id,
        )
    )
    if existing:
        return {"already_unlocked": True}

    # Check credits
    if employer.credits < 100:
        raise HTTPException(
            status_code=402,
            detail="Insufficient credits. Unlocking a candidate profile costs 100 credits.",
        )

    employer.credits -= 100
    db.add(CandidateUnlock(employer_id=employer.id, candidate_id=candidate_id, credits_spent=100))
    await db.commit()
    return {"success": True, "credits_remaining": employer.credits, "candidate_id": candidate_id}


@app.get("/api/employer/candidates/{candidate_id}/full")
async def get_candidate_full_profile(
    candidate_id: int,
    employer_email: str = Depends(get_employer_email),
    db: AsyncSession = Depends(get_db),
):
    result = await db.execute(select(Employer).where(Employer.email == employer_email))
    employer = result.scalar_one_or_none()
    if not employer:
        raise HTTPException(status_code=404, detail="Employer not found.")

    # Check if unlocked
    is_unlocked = await db.scalar(
        select(CandidateUnlock).where(
            CandidateUnlock.employer_id == employer.id,
            CandidateUnlock.candidate_id == candidate_id,
        )
    )

    # Check if candidate applied to this employer's job
    has_applied = await db.scalar(
        select(JobApplication)
        .join(Job, JobApplication.job_id == Job.id)
        .where(
            JobApplication.candidate_id == candidate_id,
            Job.employer_id == employer.id,
        )
    )

    if not is_unlocked and not has_applied:
        raise HTTPException(
            status_code=403,
            detail="You need to unlock this candidate to view their full profile.",
        )

    c_result = await db.execute(select(Candidate).where(Candidate.id == candidate_id))
    candidate = c_result.scalar_one_or_none()
    if not candidate:
        raise HTTPException(status_code=404, detail="Candidate not found.")

    return _build_candidate_dict(candidate)


# ---------------------------------------------------------------------------
# AI: Job Description Generator
# ---------------------------------------------------------------------------

class GenerateJobDescriptionRequest(BaseModel):
    title: str
    category: str = ""
    experience: str = ""
    location: str = ""
    job_type: str = "Full-time"
    salary_min: str = ""
    salary_max: str = ""
    salary_type: str = "Monthly"
    skills: str = ""


def _build_jd_prompt(body: GenerateJobDescriptionRequest) -> str:
    salary_info = ""
    if body.salary_min and body.salary_max:
        salary_info = f"₹{body.salary_min}–{body.salary_max} per {body.salary_type.lower()}"
    elif body.salary_min or body.salary_max:
        salary_info = f"₹{body.salary_min or body.salary_max} per {body.salary_type.lower()}"

    return f"""You are an expert HR professional specializing in India's manufacturing and industrial sectors.

Generate a professional, compelling job description for the following position:

Job Title: {body.title.strip()}
Department/Category: {body.category.strip() or "Not specified"}
Location: {body.location.strip() or "India"}
Experience Required: {body.experience or "Open to all levels"}
Employment Type: {body.job_type}
Salary: {salary_info or "Competitive, based on experience"}
Key Skills: {body.skills or "Not specified"}

Write the job description with EXACTLY these five sections in plain text only (no markdown, no **, no ##):

Job Summary
[2–3 sentences about the company context, the role, and why it matters]

Key Responsibilities
• [verb-led responsibility]
• [verb-led responsibility]
• [verb-led responsibility]
• [verb-led responsibility]
• [verb-led responsibility]
• [verb-led responsibility]

Required Qualifications
• [education / certification]
• [years of experience]
• [specific background requirement]

Technical Skills Required
• [skill 1]
• [skill 2]
• [skill 3]
• [skill 4]

What We Offer
• [benefit 1]
• [benefit 2]
• [benefit 3]

Rules:
- Be specific to India's manufacturing sector
- Total length: 380–450 words
- No markdown formatting whatsoever — plain text only
- Start directly with "Job Summary" (no preamble)
- Responsibilities must start with action verbs (Manage, Ensure, Coordinate, Monitor, etc.)
- Make it engaging and professional"""


async def _stream_jd_generator(prompt: str, api_key: str):
    """Async SSE generator — yields data frames for the client."""
    import json
    try:
        client = _anthropic_sdk.AsyncAnthropic(api_key=api_key)
        async with client.messages.stream(
            model="claude-haiku-4-5-20251001",
            max_tokens=1024,
            messages=[{"role": "user", "content": prompt}],
        ) as stream:
            async for text in stream.text_stream:
                yield f"data: {json.dumps({'text': text})}\n\n"
        yield "data: [DONE]\n\n"
    except Exception as exc:
        import json as _json
        yield f"data: {_json.dumps({'error': str(exc)})}\n\n"
        yield "data: [DONE]\n\n"


def _check_ai_service() -> None:
    """Raise 503 if anthropic is unavailable or not configured."""
    if not _anthropic_available:
        raise HTTPException(
            503,
            "AI service unavailable. Run: pip install anthropic"
        )
    if not settings.anthropic_api_key:
        raise HTTPException(
            503,
            "AI service not configured. Set ANTHROPIC_API_KEY in backend/.env"
        )


@app.post("/api/ai/generate-job-description/stream")
@rate_limit("15/hour")
async def generate_jd_stream(
    request: Request,
    body: GenerateJobDescriptionRequest,
    employer_email: str = Depends(get_employer_email),
    db: AsyncSession = Depends(get_db),
):
    """Stream a job description via SSE (text/event-stream)."""
    _ = request  # consumed by @rate_limit
    _check_ai_service()

    if not body.title.strip():
        raise HTTPException(400, "Job title is required to generate a description.")

    from fastapi.responses import StreamingResponse as _SR
    return _SR(
        _stream_jd_generator(_build_jd_prompt(body), settings.anthropic_api_key),
        media_type="text/event-stream",
        headers={
            "Cache-Control": "no-cache",
            "X-Accel-Buffering": "no",
            "Connection": "keep-alive",
        },
    )


@app.post("/api/ai/generate-job-description")
@rate_limit("15/hour")
async def generate_jd_json(
    request: Request,
    body: GenerateJobDescriptionRequest,
    employer_email: str = Depends(get_employer_email),
    db: AsyncSession = Depends(get_db),
):
    """Non-streaming fallback — returns full description as JSON."""
    _ = request
    _check_ai_service()

    if not body.title.strip():
        raise HTTPException(400, "Job title is required.")

    client = _anthropic_sdk.AsyncAnthropic(api_key=settings.anthropic_api_key)
    response = await client.messages.create(
        model="claude-haiku-4-5-20251001",
        max_tokens=1024,
        messages=[{"role": "user", "content": _build_jd_prompt(body)}],
    )
    return {"description": response.content[0].text}


# ---------------------------------------------------------------------------
# Health
# ---------------------------------------------------------------------------

@app.get("/api/health")
def health():
    return {"status": "ok"}
