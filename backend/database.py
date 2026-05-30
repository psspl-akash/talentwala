"""
PostgreSQL database layer using SQLAlchemy 2.0 async.

Tables:
  - employers  (id, name, email, hashed_password, company, company_website,
                industry, company_size, role, phone, created_at)
  - candidates (id, name, phone, created_at)
  - jobs       (id, employer_id FK, title, location, job_type, salary_min,
                salary_max, description, skills, created_at)

On first startup, demo seed data is inserted if tables are empty.
"""
from datetime import datetime
from typing import AsyncGenerator

from sqlalchemy import Boolean, ForeignKey, Integer, String, Text, DateTime, func, text
from sqlalchemy.ext.asyncio import AsyncSession, async_sessionmaker, create_async_engine
from sqlalchemy.orm import DeclarativeBase, Mapped, mapped_column

from config import settings

# ---------------------------------------------------------------------------
# Engine & session factory
# ---------------------------------------------------------------------------
engine = create_async_engine(settings.database_url, echo=False, pool_size=5, max_overflow=10)
async_session = async_sessionmaker(engine, class_=AsyncSession, expire_on_commit=False)


# ---------------------------------------------------------------------------
# Base model
# ---------------------------------------------------------------------------
class Base(DeclarativeBase):
    pass


# ---------------------------------------------------------------------------
# ORM models
# ---------------------------------------------------------------------------
class Employer(Base):
    __tablename__ = "employers"

    id: Mapped[int] = mapped_column(primary_key=True, autoincrement=True)
    name: Mapped[str] = mapped_column(String(255), nullable=False)
    email: Mapped[str] = mapped_column(String(255), unique=True, nullable=False, index=True)
    hashed_password: Mapped[str] = mapped_column(String(255), nullable=False)
    company: Mapped[str] = mapped_column(String(255), nullable=False, default="")
    company_website: Mapped[str] = mapped_column(String(255), nullable=False, default="")
    industry: Mapped[str] = mapped_column(String(255), nullable=False, default="")
    company_size: Mapped[str] = mapped_column(String(50), nullable=False, default="")
    role: Mapped[str] = mapped_column(String(100), nullable=False, default="")
    phone: Mapped[str] = mapped_column(String(15), nullable=False, default="")
    # Extended company profile
    location: Mapped[str] = mapped_column(String(255), nullable=False, default="")
    sub_industries: Mapped[str] = mapped_column(Text, nullable=False, default="")
    company_type: Mapped[str] = mapped_column(String(100), nullable=False, default="")
    year_founded: Mapped[str] = mapped_column(String(10), nullable=False, default="")
    key_products: Mapped[str] = mapped_column(Text, nullable=False, default="")
    gst_number: Mapped[str] = mapped_column(String(50), nullable=False, default="")
    pan_number: Mapped[str] = mapped_column(String(50), nullable=False, default="")
    head_office_address: Mapped[str] = mapped_column(Text, nullable=False, default="")
    factory_address: Mapped[str] = mapped_column(Text, nullable=False, default="")
    about_company: Mapped[str] = mapped_column(Text, nullable=False, default="")
    # File uploads
    banner_image: Mapped[str] = mapped_column(String(500), nullable=False, default="")
    logo_image: Mapped[str] = mapped_column(String(500), nullable=False, default="")
    gst_certificate: Mapped[str] = mapped_column(String(500), nullable=False, default="")
    pan_document: Mapped[str] = mapped_column(String(500), nullable=False, default="")
    # Credit / billing fields
    credits: Mapped[int] = mapped_column(Integer, nullable=False, default=0)
    plan_name: Mapped[str] = mapped_column(String(50), nullable=False, default="Free")
    free_jobs_posted: Mapped[int] = mapped_column(Integer, nullable=False, default=0)
    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), server_default=func.now(), nullable=False
    )


class Candidate(Base):
    __tablename__ = "candidates"

    id: Mapped[int] = mapped_column(primary_key=True, autoincrement=True)
    name: Mapped[str] = mapped_column(String(255), nullable=False)
    phone: Mapped[str] = mapped_column(String(15), unique=True, nullable=False, index=True)
    email: Mapped[str] = mapped_column(String(255), nullable=False, default="")
    gender: Mapped[str] = mapped_column(String(20), nullable=False, default="")
    experience_type: Mapped[str] = mapped_column(String(20), nullable=False, default="")
    profile_method: Mapped[str] = mapped_column(String(20), nullable=False, default="")
    preferred_departments: Mapped[str] = mapped_column(Text, nullable=False, default="")
    preferred_job_titles: Mapped[str] = mapped_column(Text, nullable=False, default="")
    preferred_locations: Mapped[str] = mapped_column(Text, nullable=False, default="")
    preferred_industries: Mapped[str] = mapped_column(Text, nullable=False, default="")
    preferred_sub_industries: Mapped[str] = mapped_column(Text, nullable=False, default="")
    education_level: Mapped[str] = mapped_column(String(50), nullable=False, default="")
    degree: Mapped[str] = mapped_column(String(200), nullable=False, default="")
    field_of_study: Mapped[str] = mapped_column(String(200), nullable=False, default="")
    university: Mapped[str] = mapped_column(String(255), nullable=False, default="")
    passing_year: Mapped[str] = mapped_column(String(10), nullable=False, default="")
    currently_attending: Mapped[bool] = mapped_column(Boolean, nullable=False, default=False)
    skills: Mapped[str] = mapped_column(Text, nullable=False, default="")
    resume_url: Mapped[str] = mapped_column(String(500), nullable=False, default="")
    current_location: Mapped[str] = mapped_column(String(255), nullable=False, default="")
    date_of_birth: Mapped[str] = mapped_column(String(20), nullable=False, default="")
    current_ctc: Mapped[str] = mapped_column(String(100), nullable=False, default="")
    total_experience: Mapped[str] = mapped_column(String(50), nullable=False, default="")
    current_company: Mapped[str] = mapped_column(String(255), nullable=False, default="")
    current_designation: Mapped[str] = mapped_column(String(255), nullable=False, default="")
    registration_step: Mapped[int] = mapped_column(Integer, nullable=False, default=1)
    is_registered: Mapped[bool] = mapped_column(Boolean, nullable=False, default=False)
    # Extended profile sections
    profile_summary: Mapped[str] = mapped_column(Text, nullable=False, default="")
    work_experiences: Mapped[str] = mapped_column(Text, nullable=False, default="[]")
    educations: Mapped[str] = mapped_column(Text, nullable=False, default="[]")
    certificates: Mapped[str] = mapped_column(Text, nullable=False, default="[]")
    references_data: Mapped[str] = mapped_column(Text, nullable=False, default="[]")
    achievements_data: Mapped[str] = mapped_column(Text, nullable=False, default="[]")
    has_passport: Mapped[bool] = mapped_column(Boolean, nullable=False, default=False)
    willing_to_travel: Mapped[str] = mapped_column(String(50), nullable=False, default="")
    social_links: Mapped[str] = mapped_column(Text, nullable=False, default="{}")
    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), server_default=func.now(), nullable=False
    )


class EmployerSubUser(Base):
    __tablename__ = "employer_sub_users"

    id: Mapped[int] = mapped_column(primary_key=True, autoincrement=True)
    employer_id: Mapped[int] = mapped_column(Integer, ForeignKey("employers.id"), nullable=False)
    name: Mapped[str] = mapped_column(String(255), nullable=False)
    email: Mapped[str] = mapped_column(String(255), nullable=False)
    phone: Mapped[str] = mapped_column(String(15), nullable=False, default="")
    role: Mapped[str] = mapped_column(String(100), nullable=False, default="")
    permissions: Mapped[str] = mapped_column(Text, nullable=False, default="")  # comma-separated keys
    hashed_password: Mapped[str | None] = mapped_column(String(255), nullable=True, default=None)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=func.now(), nullable=False)


class Job(Base):
    __tablename__ = "jobs"

    id: Mapped[int] = mapped_column(primary_key=True, autoincrement=True)
    employer_id: Mapped[int] = mapped_column(Integer, ForeignKey("employers.id"), nullable=False)
    title: Mapped[str] = mapped_column(String(255), nullable=False)
    location: Mapped[str] = mapped_column(String(255), nullable=False)
    job_type: Mapped[str] = mapped_column(String(50), nullable=False)
    category: Mapped[str] = mapped_column(String(100), nullable=False, default="")
    status: Mapped[str] = mapped_column(String(50), nullable=False, default="Draft")
    vacancies: Mapped[int] = mapped_column(Integer, nullable=False, default=1)
    experience: Mapped[str] = mapped_column(String(100), nullable=False, default="")
    education: Mapped[str] = mapped_column(String(100), nullable=False, default="")
    salary_type: Mapped[str] = mapped_column(String(50), nullable=False, default="Monthly")
    salary_min: Mapped[str] = mapped_column(String(50), nullable=False, default="")
    salary_max: Mapped[str] = mapped_column(String(50), nullable=False, default="")
    description: Mapped[str] = mapped_column(Text, nullable=False)
    skills: Mapped[str] = mapped_column(Text, nullable=False, default="")
    deadline: Mapped[str | None] = mapped_column(String(20), nullable=True, default=None)
    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), server_default=func.now(), nullable=False
    )


class PurchaseHistory(Base):
    __tablename__ = "purchase_history"

    id: Mapped[int] = mapped_column(primary_key=True, autoincrement=True)
    employer_id: Mapped[int] = mapped_column(Integer, ForeignKey("employers.id"), nullable=False)
    plan_name: Mapped[str] = mapped_column(String(50), nullable=False)
    amount_paise: Mapped[int] = mapped_column(Integer, nullable=False)
    credits_added: Mapped[int] = mapped_column(Integer, nullable=False)
    razorpay_order_id: Mapped[str] = mapped_column(String(200), nullable=False, default="")
    razorpay_payment_id: Mapped[str] = mapped_column(String(200), nullable=False, default="")
    status: Mapped[str] = mapped_column(String(20), nullable=False, default="pending")
    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), server_default=func.now(), nullable=False
    )


class SavedJob(Base):
    __tablename__ = "saved_jobs"

    id: Mapped[int] = mapped_column(primary_key=True, autoincrement=True)
    candidate_id: Mapped[int] = mapped_column(Integer, ForeignKey("candidates.id"), nullable=False)
    job_id: Mapped[int] = mapped_column(Integer, ForeignKey("jobs.id"), nullable=False)
    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), server_default=func.now(), nullable=False
    )


class JobApplication(Base):
    __tablename__ = "job_applications"

    id: Mapped[int] = mapped_column(primary_key=True, autoincrement=True)
    candidate_id: Mapped[int] = mapped_column(Integer, ForeignKey("candidates.id"), nullable=False)
    job_id: Mapped[int] = mapped_column(Integer, ForeignKey("jobs.id"), nullable=False)
    status: Mapped[str] = mapped_column(String(50), nullable=False, default="Applied")
    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), server_default=func.now(), nullable=False
    )


class CandidateUnlock(Base):
    __tablename__ = "candidate_unlocks"

    id: Mapped[int] = mapped_column(primary_key=True, autoincrement=True)
    employer_id: Mapped[int] = mapped_column(Integer, ForeignKey("employers.id"), nullable=False)
    candidate_id: Mapped[int] = mapped_column(Integer, ForeignKey("candidates.id"), nullable=False)
    credits_spent: Mapped[int] = mapped_column(Integer, nullable=False, default=100)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=func.now(), nullable=False)


class CandidateOnboarding(Base):
    """One candidate can be onboarded to at most ONE employer at a time (unique on candidate_id)."""
    __tablename__ = "candidate_onboardings"

    id: Mapped[int] = mapped_column(primary_key=True, autoincrement=True)
    candidate_id: Mapped[int] = mapped_column(Integer, ForeignKey("candidates.id"), nullable=False, unique=True)
    employer_id: Mapped[int] = mapped_column(Integer, ForeignKey("employers.id"), nullable=False)
    job_application_id: Mapped[int | None] = mapped_column(Integer, ForeignKey("job_applications.id"), nullable=True)
    notes: Mapped[str] = mapped_column(Text, nullable=False, default="")
    onboarded_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=func.now(), nullable=False)


class ContactMessage(Base):
    __tablename__ = "contact_messages"

    id: Mapped[int] = mapped_column(primary_key=True, autoincrement=True)
    name: Mapped[str] = mapped_column(String(255), nullable=False)
    email: Mapped[str] = mapped_column(String(255), nullable=False)
    phone: Mapped[str] = mapped_column(String(20), nullable=False, default="")
    subject: Mapped[str] = mapped_column(String(255), nullable=False, default="General")
    message: Mapped[str] = mapped_column(Text, nullable=False)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=func.now(), nullable=False)


class Notification(Base):
    __tablename__ = "notifications"

    id: Mapped[int] = mapped_column(primary_key=True, autoincrement=True)
    employer_id: Mapped[int] = mapped_column(Integer, ForeignKey("employers.id"), nullable=False)
    type: Mapped[str] = mapped_column(String(50), nullable=False)  # new_application | interview_scheduled
    title: Mapped[str] = mapped_column(String(255), nullable=False)
    message: Mapped[str] = mapped_column(Text, nullable=False, default="")
    is_read: Mapped[bool] = mapped_column(Boolean, nullable=False, default=False)
    reference_id: Mapped[int | None] = mapped_column(Integer, nullable=True, default=None)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=func.now(), nullable=False)


class Interview(Base):
    __tablename__ = "interviews"

    id: Mapped[int] = mapped_column(primary_key=True, autoincrement=True)
    job_application_id: Mapped[int | None] = mapped_column(Integer, ForeignKey("job_applications.id"), nullable=True, default=None)
    candidate_id: Mapped[int] = mapped_column(Integer, ForeignKey("candidates.id"), nullable=False)
    job_id: Mapped[int | None] = mapped_column(Integer, ForeignKey("jobs.id"), nullable=True, default=None)
    employer_id: Mapped[int] = mapped_column(Integer, ForeignKey("employers.id"), nullable=False)
    source: Mapped[str] = mapped_column(String(20), nullable=False, default="application")  # application | resume_db
    scheduled_date: Mapped[str] = mapped_column(String(20), nullable=False)
    scheduled_time: Mapped[str] = mapped_column(String(10), nullable=False, default="")
    interview_type: Mapped[str] = mapped_column(String(50), nullable=False, default="In-Person")
    notes: Mapped[str] = mapped_column(Text, nullable=False, default="")
    status: Mapped[str] = mapped_column(String(20), nullable=False, default="Scheduled")
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=func.now(), nullable=False)


# ---------------------------------------------------------------------------
# Seed: 100 fully-profiled registered candidates (no applications)
# ---------------------------------------------------------------------------
_SEED_CANDIDATES = [
    # ── Production Engineers / Operators (1–15) ───────────────────────────────
    dict(name="Amit Sharma", phone="9800000001", email="amit.sharma@demo.in", gender="Male", experience_type="experienced", profile_method="manual", preferred_departments="Production", preferred_industries="Engineering", current_designation="Production Engineer", current_location="Ahmedabad, Gujarat", total_experience="3-5 Years", skills="Lean Manufacturing,Production Planning,OEE,Kaizen,5S", education_level="Graduation/Diploma", degree="B.E. Mechanical", field_of_study="Mechanical Engineering", university="GTU", passing_year="2019", is_registered=True, registration_step=8),
    dict(name="Suresh Patel", phone="9800000002", email="suresh.patel@demo.in", gender="Male", experience_type="experienced", profile_method="manual", preferred_departments="Production", preferred_industries="Plastic", current_designation="Senior Production Supervisor", current_location="Surat, Gujarat", total_experience="7-10 Years", skills="Injection Moulding,OEE,Mould Setting,Team Management,Quality Control", education_level="Graduation/Diploma", degree="Diploma Plastics", field_of_study="Plastics Technology", university="GSBPB", passing_year="2015", is_registered=True, registration_step=8),
    dict(name="Ramesh Mehta", phone="9800000003", email="ramesh.mehta@demo.in", gender="Male", experience_type="experienced", profile_method="ai", preferred_departments="Production", preferred_industries="Automobile", current_designation="Team Leader – Press Shop", current_location="Pune, Maharashtra", total_experience="5-7 Years", skills="Press Shop,Deep Drawing,Die Setting,Team Management,Safety", education_level="Graduation/Diploma", degree="Diploma Mechanical", field_of_study="Mechanical", university="MSBTE", passing_year="2017", is_registered=True, registration_step=8),
    dict(name="Vijay Desai", phone="9800000004", email="vijay.desai@demo.in", gender="Male", experience_type="experienced", profile_method="manual", preferred_departments="Production", preferred_industries="Food Processing", current_designation="Production Supervisor", current_location="Rajkot, Gujarat", total_experience="4-7 Years", skills="GMP,HACCP,Food Processing,Shift Management,FSSAI", education_level="Graduation/Diploma", degree="B.Tech Food Technology", field_of_study="Food Technology", university="GTU", passing_year="2018", is_registered=True, registration_step=8),
    dict(name="Nilesh Joshi", phone="9800000005", email="nilesh.joshi@demo.in", gender="Male", experience_type="fresher", profile_method="ai", preferred_departments="Production", preferred_industries="Engineering", current_designation="Junior Production Engineer", current_location="Vadodara, Gujarat", total_experience="<1 Year", skills="Production Planning,AutoCAD,MS Excel,Quality Basics,Safety", education_level="Graduation/Diploma", degree="B.E. Production", field_of_study="Production Engineering", university="MSU Baroda", passing_year="2024", is_registered=True, registration_step=8),
    dict(name="Kamlesh Rana", phone="9800000006", email="kamlesh.rana@demo.in", gender="Male", experience_type="experienced", profile_method="manual", preferred_departments="Production", preferred_industries="Pharmaceutical", current_designation="Production Chemist", current_location="Ahmedabad, Gujarat", total_experience="2-4 Years", skills="cGMP,BMR,Oral Solid Dosage,API Manufacturing,QC Basics", education_level="Graduation/Diploma", degree="B.Pharm", field_of_study="Pharmacy", university="GTU", passing_year="2021", is_registered=True, registration_step=8),
    dict(name="Priya Trivedi", phone="9800000007", email="priya.trivedi@demo.in", gender="Female", experience_type="experienced", profile_method="manual", preferred_departments="Production", preferred_industries="Textile", current_designation="Production Executive", current_location="Surat, Gujarat", total_experience="2-4 Years", skills="Textile Processing,Quality Control,Production Planning,Loom Operation,ERP", education_level="Graduation/Diploma", degree="B.Tech Textile", field_of_study="Textile Technology", university="GTU", passing_year="2020", is_registered=True, registration_step=8),
    dict(name="Mohan Solanki", phone="9800000008", email="mohan.solanki@demo.in", gender="Male", experience_type="experienced", profile_method="ai", preferred_departments="Production", preferred_industries="Metal", current_designation="Welding Supervisor", current_location="Rajkot, Gujarat", total_experience="5-7 Years", skills="MIG/TIG Welding,WPS/PQR,Weld Inspection,Team Management,Safety", education_level="Graduation/Diploma", degree="ITI Welding", field_of_study="Welding Technology", university="NCVT", passing_year="2017", is_registered=True, registration_step=8),
    dict(name="Rakesh Shah", phone="9800000009", email="rakesh.shah@demo.in", gender="Male", experience_type="experienced", profile_method="manual", preferred_departments="Production", preferred_industries="Chemicals", current_designation="Process Operator", current_location="Vadodara, Gujarat", total_experience="3-5 Years", skills="Chemical Process,Safety,HIRA,Permit to Work,DCS Operation", education_level="Graduation/Diploma", degree="Diploma Chemical", field_of_study="Chemical Engineering", university="GSBPB", passing_year="2019", is_registered=True, registration_step=8),
    dict(name="Hitesh Parmar", phone="9800000010", email="hitesh.parmar@demo.in", gender="Male", experience_type="experienced", profile_method="manual", preferred_departments="Production", preferred_industries="Packaging", current_designation="Packaging Line Operator", current_location="Ahmedabad, Gujarat", total_experience="2-4 Years", skills="Packaging Machines,Machine Operation,Quality Checks,GMP,FSSAI", education_level="Masters/Post-Graduation", degree="ITI", field_of_study="Fitter", university="NCVT", passing_year="2020", is_registered=True, registration_step=8),
    # ── Sales & Business Development (11–25) ─────────────────────────────────
    dict(name="Rajesh Bhatt", phone="9800000011", email="rajesh.bhatt@demo.in", gender="Male", experience_type="experienced", profile_method="ai", preferred_departments="Sales", preferred_industries="Engineering", current_designation="Sales Executive", current_location="Ahmedabad, Gujarat", total_experience="2-4 Years", skills="B2B Sales,Industrial Products,Client Management,CRM,Negotiation", education_level="Graduation/Diploma", degree="B.B.A.", field_of_study="Business Administration", university="Gujarat University", passing_year="2021", is_registered=True, registration_step=8),
    dict(name="Sanjay Modi", phone="9800000012", email="sanjay.modi@demo.in", gender="Male", experience_type="experienced", profile_method="manual", preferred_departments="Sales", preferred_industries="Pharmaceutical", current_designation="Medical Sales Representative", current_location="Ahmedabad, Gujarat", total_experience="3-5 Years", skills="Pharmaceutical Sales,Doctor Visits,Territory Management,CRM,Target Achievement", education_level="Graduation/Diploma", degree="B.Pharm", field_of_study="Pharmacy", university="GTU", passing_year="2019", is_registered=True, registration_step=8),
    dict(name="Neha Gandhi", phone="9800000013", email="neha.gandhi@demo.in", gender="Female", experience_type="experienced", profile_method="ai", preferred_departments="Sales", preferred_industries="Food Processing", current_designation="Sales Manager", current_location="Mumbai, Maharashtra", total_experience="5-7 Years", skills="FMCG Sales,Distribution,Key Account Management,Trade Marketing,MS Excel", education_level="Masters/Post-Graduation", degree="MBA Marketing", field_of_study="Marketing", university="Mumbai University", passing_year="2018", is_registered=True, registration_step=8),
    dict(name="Dinesh Thakkar", phone="9800000014", email="dinesh.thakkar@demo.in", gender="Male", experience_type="experienced", profile_method="manual", preferred_departments="Sales", preferred_industries="Automobile", current_designation="Business Development Manager", current_location="Pune, Maharashtra", total_experience="7-10 Years", skills="Automotive Sales,OEM Relations,Business Development,CRM,Strategic Planning", education_level="Masters/Post-Graduation", degree="MBA", field_of_study="Business Management", university="Pune University", passing_year="2015", is_registered=True, registration_step=8),
    dict(name="Pooja Chauhan", phone="9800000015", email="pooja.chauhan@demo.in", gender="Female", experience_type="fresher", profile_method="manual", preferred_departments="Sales", preferred_industries="Plastic", current_designation="Sales Coordinator", current_location="Surat, Gujarat", total_experience="<1 Year", skills="MS Excel,Communication,Order Management,Customer Service,Email Drafting", education_level="Graduation/Diploma", degree="B.Com", field_of_study="Commerce", university="Veer Narmad South Gujarat University", passing_year="2024", is_registered=True, registration_step=8),
    # ── Quality & Compliance (16–28) ──────────────────────────────────────────
    dict(name="Girish Pandya", phone="9800000016", email="girish.pandya@demo.in", gender="Male", experience_type="experienced", profile_method="manual", preferred_departments="Quality", preferred_industries="Automobile", current_designation="Quality Inspector", current_location="Pune, Maharashtra", total_experience="3-5 Years", skills="IATF 16949,CMM,Control Plan,PPM Management,PPAP", education_level="Graduation/Diploma", degree="Diploma Mechanical", field_of_study="Mechanical", university="MSBTE", passing_year="2019", is_registered=True, registration_step=8),
    dict(name="Kavita Vasava", phone="9800000017", email="kavita.vasava@demo.in", gender="Female", experience_type="experienced", profile_method="ai", preferred_departments="Quality", preferred_industries="Pharmaceutical", current_designation="Quality Analyst – Microbiology", current_location="Ahmedabad, Gujarat", total_experience="2-4 Years", skills="Microbiology,Sterility Testing,Environmental Monitoring,GLP,ISO 17025", education_level="Masters/Post-Graduation", degree="M.Sc Microbiology", field_of_study="Microbiology", university="Gujarat University", passing_year="2020", is_registered=True, registration_step=8),
    dict(name="Paresh Raval", phone="9800000018", email="paresh.raval@demo.in", gender="Male", experience_type="experienced", profile_method="manual", preferred_departments="Quality", preferred_industries="Food Processing", current_designation="QA Executive", current_location="Rajkot, Gujarat", total_experience="2-4 Years", skills="FSSAI,HACCP,Lab Testing,Audit Management,ISO 22000", education_level="Graduation/Diploma", degree="B.Tech Food Technology", field_of_study="Food Technology", university="GTU", passing_year="2020", is_registered=True, registration_step=8),
    dict(name="Sunita Rathod", phone="9800000019", email="sunita.rathod@demo.in", gender="Female", experience_type="experienced", profile_method="ai", preferred_departments="Quality", preferred_industries="Engineering", current_designation="Senior Quality Engineer", current_location="Vadodara, Gujarat", total_experience="5-7 Years", skills="ISO 9001,FMEA,SPC,8D Problem Solving,Supplier Quality", education_level="Masters/Post-Graduation", degree="M.Tech Quality", field_of_study="Quality Engineering", university="MSU Baroda", passing_year="2017", is_registered=True, registration_step=8),
    dict(name="Bhavesh Chaudhary", phone="9800000020", email="bhavesh.chaudhary@demo.in", gender="Male", experience_type="experienced", profile_method="manual", preferred_departments="Quality", preferred_industries="Plastic", current_designation="Quality Control Inspector", current_location="Surat, Gujarat", total_experience="3-5 Years", skills="QCP,PPAP,APQP,8D,Plastic Part Inspection", education_level="Graduation/Diploma", degree="B.E. Plastics", field_of_study="Plastics Engineering", university="GTU", passing_year="2019", is_registered=True, registration_step=8),
    # ── Maintenance (21–33) ───────────────────────────────────────────────────
    dict(name="Jignesh Patel", phone="9800000021", email="jignesh.patel@demo.in", gender="Male", experience_type="experienced", profile_method="manual", preferred_departments="Maintenance", preferred_industries="Engineering", current_designation="Electrical Maintenance Engineer", current_location="Ahmedabad, Gujarat", total_experience="4-7 Years", skills="PLC Programming,Electrical Maintenance,HT/LT Panels,Troubleshooting,SCADA", education_level="Graduation/Diploma", degree="B.E. Electrical", field_of_study="Electrical Engineering", university="GTU", passing_year="2018", is_registered=True, registration_step=8),
    dict(name="Kishan Solanki", phone="9800000022", email="kishan.solanki@demo.in", gender="Male", experience_type="experienced", profile_method="ai", preferred_departments="Maintenance", preferred_industries="Plastic", current_designation="Maintenance Fitter", current_location="Surat, Gujarat", total_experience="3-5 Years", skills="Hydraulics,Injection Moulding Maintenance,Mechanical Fitting,Pneumatics,Preventive Maintenance", education_level="Graduation/Diploma", degree="ITI Fitter", field_of_study="Fitter", university="NCVT", passing_year="2019", is_registered=True, registration_step=8),
    dict(name="Nayan Desai", phone="9800000023", email="nayan.desai@demo.in", gender="Male", experience_type="experienced", profile_method="manual", preferred_departments="Maintenance", preferred_industries="Automobile", current_designation="Mechanical Maintenance Technician", current_location="Pune, Maharashtra", total_experience="2-4 Years", skills="Mechanical Maintenance,Hydraulics,Pneumatics,Gearbox Repair,Preventive Maintenance", education_level="Graduation/Diploma", degree="Diploma Mechanical", field_of_study="Mechanical", university="MSBTE", passing_year="2020", is_registered=True, registration_step=8),
    dict(name="Om Trivedi", phone="9800000024", email="om.trivedi@demo.in", gender="Male", experience_type="fresher", profile_method="ai", preferred_departments="Maintenance", preferred_industries="Food Processing", current_designation="Trainee Maintenance Technician", current_location="Rajkot, Gujarat", total_experience="<1 Year", skills="Electrical Basics,Mechanical Fitting,Machine Maintenance,Safety,MS Excel", education_level="Graduation/Diploma", degree="ITI Electrician", field_of_study="Electrician", university="NCVT", passing_year="2023", is_registered=True, registration_step=8),
    dict(name="Ritu Shah", phone="9800000025", email="ritu.shah@demo.in", gender="Female", experience_type="experienced", profile_method="manual", preferred_departments="Maintenance", preferred_industries="Engineering", current_designation="Instrumentation Engineer", current_location="Vadodara, Gujarat", total_experience="3-5 Years", skills="Instrumentation,PLC,SCADA,Control Systems,Calibration", education_level="Graduation/Diploma", degree="B.E. Instrumentation", field_of_study="Instrumentation", university="GTU", passing_year="2019", is_registered=True, registration_step=8),
    # ── HR & Administration (26–36) ───────────────────────────────────────────
    dict(name="Anita Joshi", phone="9800000026", email="anita.joshi@demo.in", gender="Female", experience_type="experienced", profile_method="manual", preferred_departments="Human Resources", preferred_industries="Engineering", current_designation="HR Executive", current_location="Ahmedabad, Gujarat", total_experience="2-4 Years", skills="Recruitment,HRMS,Onboarding,Employee Engagement,Payroll", education_level="Masters/Post-Graduation", degree="MBA HR", field_of_study="Human Resources", university="GTU", passing_year="2021", is_registered=True, registration_step=8),
    dict(name="Seema Mehta", phone="9800000027", email="seema.mehta@demo.in", gender="Female", experience_type="experienced", profile_method="ai", preferred_departments="Human Resources", preferred_industries="Pharmaceutical", current_designation="Senior HR Manager", current_location="Ahmedabad, Gujarat", total_experience="7-10 Years", skills="Strategic HR,Talent Acquisition,Performance Management,Labour Law,HRMS", education_level="Masters/Post-Graduation", degree="MBA HR", field_of_study="Human Resources", university="Gujarat University", passing_year="2015", is_registered=True, registration_step=8),
    dict(name="Tina Parmar", phone="9800000028", email="tina.parmar@demo.in", gender="Female", experience_type="fresher", profile_method="manual", preferred_departments="Human Resources", preferred_industries="Food Processing", current_designation="HR Trainee", current_location="Surat, Gujarat", total_experience="<1 Year", skills="Recruitment,Communication,MS Office,Documentation,Interviewing", education_level="Masters/Post-Graduation", degree="MSW", field_of_study="Social Work", university="Veer Narmad South Gujarat University", passing_year="2024", is_registered=True, registration_step=8),
    dict(name="Usha Bhatt", phone="9800000029", email="usha.bhatt@demo.in", gender="Female", experience_type="experienced", profile_method="manual", preferred_departments="Human Resources", preferred_industries="Automobile", current_designation="HR & Admin Executive", current_location="Pune, Maharashtra", total_experience="3-5 Years", skills="Recruitment,Attendance Management,Statutory Compliance,Employee Relations,Administration", education_level="Graduation/Diploma", degree="B.A.", field_of_study="Arts", university="Pune University", passing_year="2019", is_registered=True, registration_step=8),
    dict(name="Vandana Rana", phone="9800000030", email="vandana.rana@demo.in", gender="Female", experience_type="experienced", profile_method="ai", preferred_departments="Human Resources", preferred_industries="Textile", current_designation="Talent Acquisition Specialist", current_location="Surat, Gujarat", total_experience="4-7 Years", skills="Talent Acquisition,Bulk Hiring,JD Writing,HRIS,LinkedIn Sourcing", education_level="Masters/Post-Graduation", degree="PGDM HR", field_of_study="Human Resources", university="Symbiosis", passing_year="2018", is_registered=True, registration_step=8),
    # ── Finance & Accounts (31–41) ────────────────────────────────────────────
    dict(name="Deepak Pandya", phone="9800000031", email="deepak.pandya@demo.in", gender="Male", experience_type="experienced", profile_method="manual", preferred_departments="Finance & Accounts", preferred_industries="Engineering", current_designation="Accounts Executive", current_location="Ahmedabad, Gujarat", total_experience="2-4 Years", skills="Tally ERP,GST,TDS,Bank Reconciliation,MS Excel", education_level="Graduation/Diploma", degree="B.Com", field_of_study="Commerce", university="Gujarat University", passing_year="2020", is_registered=True, registration_step=8),
    dict(name="Geeta Chauhan", phone="9800000032", email="geeta.chauhan@demo.in", gender="Female", experience_type="experienced", profile_method="ai", preferred_departments="Finance & Accounts", preferred_industries="Pharmaceutical", current_designation="Senior Accountant", current_location="Ahmedabad, Gujarat", total_experience="5-7 Years", skills="Tally ERP,SAP FICO,GST Returns,MIS Reports,Audit Coordination", education_level="Masters/Post-Graduation", degree="M.Com", field_of_study="Commerce", university="Gujarat University", passing_year="2017", is_registered=True, registration_step=8),
    dict(name="Ketan Modi", phone="9800000033", email="ketan.modi@demo.in", gender="Male", experience_type="experienced", profile_method="manual", preferred_departments="Finance & Accounts", preferred_industries="Automobile", current_designation="Finance Manager", current_location="Pune, Maharashtra", total_experience="10+ Years", skills="Financial Planning,P&L Management,SAP,MIS,Budgeting", education_level="Masters/Post-Graduation", degree="MBA Finance", field_of_study="Finance", university="Pune University", passing_year="2013", is_registered=True, registration_step=8),
    dict(name="Lata Vasava", phone="9800000034", email="lata.vasava@demo.in", gender="Female", experience_type="fresher", profile_method="manual", preferred_departments="Finance & Accounts", preferred_industries="Food Processing", current_designation="Junior Accountant", current_location="Vadodara, Gujarat", total_experience="<1 Year", skills="Tally,GST Basics,MS Excel,Petty Cash,Invoice Processing", education_level="Graduation/Diploma", degree="B.Com", field_of_study="Commerce", university="MSU Baroda", passing_year="2024", is_registered=True, registration_step=8),
    dict(name="Manish Rathod", phone="9800000035", email="manish.rathod@demo.in", gender="Male", experience_type="experienced", profile_method="ai", preferred_departments="Finance & Accounts", preferred_industries="Engineering", current_designation="Cost Accountant", current_location="Ahmedabad, Gujarat", total_experience="3-5 Years", skills="CMA,Cost Accounting,SAP,Variance Analysis,Budgeting", education_level="Graduation/Diploma", degree="CMA Inter", field_of_study="Cost Accounting", university="ICMAI", passing_year="2019", is_registered=True, registration_step=8),
    # ── Design & Engineering (36–46) ──────────────────────────────────────────
    dict(name="Chirag Bhatt", phone="9800000036", email="chirag.bhatt@demo.in", gender="Male", experience_type="experienced", profile_method="manual", preferred_departments="Design", preferred_industries="Automobile", current_designation="Senior Design Engineer – Sheet Metal", current_location="Pune, Maharashtra", total_experience="5-7 Years", skills="CATIA V5,SolidWorks,Sheet Metal DFM,GD&T,DFMEA", education_level="Graduation/Diploma", degree="B.E. Mechanical", field_of_study="Mechanical Engineering", university="Pune University", passing_year="2017", is_registered=True, registration_step=8),
    dict(name="Ekta Sharma", phone="9800000037", email="ekta.sharma@demo.in", gender="Female", experience_type="experienced", profile_method="ai", preferred_departments="Design", preferred_industries="Packaging", current_designation="Packaging Design Engineer", current_location="Ahmedabad, Gujarat", total_experience="3-5 Years", skills="ArtiosCAD,AutoCAD,Packaging Testing,Cost Optimisation,Adobe Illustrator", education_level="Graduation/Diploma", degree="B.E. Mechanical", field_of_study="Mechanical Engineering", university="GTU", passing_year="2019", is_registered=True, registration_step=8),
    dict(name="Faruk Shaikh", phone="9800000038", email="faruk.shaikh@demo.in", gender="Male", experience_type="experienced", profile_method="manual", preferred_departments="Design", preferred_industries="Engineering", current_designation="CAD/CAM Engineer", current_location="Rajkot, Gujarat", total_experience="4-7 Years", skills="SolidWorks,AutoCAD,CNC Programming,GD&T,Jig & Fixture", education_level="Graduation/Diploma", degree="Diploma Mechanical", field_of_study="Mechanical", university="GSBPB", passing_year="2018", is_registered=True, registration_step=8),
    dict(name="Hetal Patel", phone="9800000039", email="hetal.patel@demo.in", gender="Female", experience_type="fresher", profile_method="ai", preferred_departments="Design", preferred_industries="Plastic", current_designation="Graduate Trainee – Design", current_location="Surat, Gujarat", total_experience="<1 Year", skills="SolidWorks,AutoCAD,Plastics Design,DFM Basics,MS Office", education_level="Graduation/Diploma", degree="B.E. Plastics", field_of_study="Plastics Engineering", university="GTU", passing_year="2024", is_registered=True, registration_step=8),
    dict(name="Ishan Joshi", phone="9800000040", email="ishan.joshi@demo.in", gender="Male", experience_type="experienced", profile_method="manual", preferred_departments="Design", preferred_industries="Engineering", current_designation="R&D Engineer", current_location="Vadodara, Gujarat", total_experience="3-5 Years", skills="R&D,Product Development,Material Testing,FMEA,Technical Documentation", education_level="Masters/Post-Graduation", degree="M.Tech Mechanical", field_of_study="Mechanical Engineering", university="MSU Baroda", passing_year="2019", is_registered=True, registration_step=8),
    # ── Automation & IT (41–51) ───────────────────────────────────────────────
    dict(name="Jayesh Trivedi", phone="9800000041", email="jayesh.trivedi@demo.in", gender="Male", experience_type="experienced", profile_method="manual", preferred_departments="Automation", preferred_industries="Engineering", current_designation="Automation Engineer – PLC/SCADA", current_location="Pune, Maharashtra", total_experience="4-7 Years", skills="Siemens S7 PLC,Allen Bradley,SCADA,HMI,Industry 4.0", education_level="Graduation/Diploma", degree="B.E. Electrical", field_of_study="Electrical Engineering", university="Pune University", passing_year="2018", is_registered=True, registration_step=8),
    dict(name="Kiran Mehta", phone="9800000042", email="kiran.mehta@demo.in", gender="Female", experience_type="experienced", profile_method="ai", preferred_departments="Automation", preferred_industries="Pharmaceutical", current_designation="SCADA Developer", current_location="Ahmedabad, Gujarat", total_experience="3-5 Years", skills="SCADA,WinCC,PLC Programming,DCS,Validation", education_level="Graduation/Diploma", degree="B.E. Electronics", field_of_study="Electronics", university="GTU", passing_year="2019", is_registered=True, registration_step=8),
    dict(name="Lalit Chauhan", phone="9800000043", email="lalit.chauhan@demo.in", gender="Male", experience_type="experienced", profile_method="manual", preferred_departments="Automation", preferred_industries="Automobile", current_designation="Robotics Engineer", current_location="Pune, Maharashtra", total_experience="5-7 Years", skills="Fanuc Robots,ABB Robotics,PLC,Robot Programming,Commissioning", education_level="Graduation/Diploma", degree="B.E. Electronics", field_of_study="Electronics", university="Pune University", passing_year="2017", is_registered=True, registration_step=8),
    dict(name="Mamta Desai", phone="9800000044", email="mamta.desai@demo.in", gender="Female", experience_type="fresher", profile_method="ai", preferred_departments="Automation", preferred_industries="Food Processing", current_designation="Automation Trainee", current_location="Vadodara, Gujarat", total_experience="<1 Year", skills="PLC Basics,Electrical,Instrumentation,MS Office,AutoCAD", education_level="Graduation/Diploma", degree="B.E. Instrumentation", field_of_study="Instrumentation", university="GTU", passing_year="2024", is_registered=True, registration_step=8),
    dict(name="Nilesh Gandhi", phone="9800000045", email="nilesh.gandhi@demo.in", gender="Male", experience_type="experienced", profile_method="manual", preferred_departments="Automation", preferred_industries="Engineering", current_designation="IoT Engineer", current_location="Ahmedabad, Gujarat", total_experience="2-4 Years", skills="IoT,MQTT,Python,Industry 4.0,Cloud Integration", education_level="Masters/Post-Graduation", degree="M.Tech Electronics", field_of_study="Electronics", university="GTU", passing_year="2021", is_registered=True, registration_step=8),
    # ── Purchase & Supply Chain (46–56) ───────────────────────────────────────
    dict(name="Prakash Solanki", phone="9800000046", email="prakash.solanki@demo.in", gender="Male", experience_type="experienced", profile_method="manual", preferred_departments="Purchase", preferred_industries="Engineering", current_designation="Purchase Officer", current_location="Ahmedabad, Gujarat", total_experience="3-5 Years", skills="Procurement,Vendor Development,ERP,Cost Negotiation,Purchase Orders", education_level="Graduation/Diploma", degree="B.E. Mechanical", field_of_study="Mechanical", university="GTU", passing_year="2019", is_registered=True, registration_step=8),
    dict(name="Rohit Parmar", phone="9800000047", email="rohit.parmar@demo.in", gender="Male", experience_type="experienced", profile_method="ai", preferred_departments="Supply Chain", preferred_industries="Automobile", current_designation="Supply Chain Manager", current_location="Pune, Maharashtra", total_experience="7-10 Years", skills="Automotive Supply Chain,OTIF,SAP MM,JIT,Supplier Development", education_level="Masters/Post-Graduation", degree="MBA Operations", field_of_study="Operations Management", university="Symbiosis", passing_year="2015", is_registered=True, registration_step=8),
    dict(name="Sachin Raval", phone="9800000048", email="sachin.raval@demo.in", gender="Male", experience_type="experienced", profile_method="manual", preferred_departments="Purchase", preferred_industries="Pharmaceutical", current_designation="Purchase Manager", current_location="Ahmedabad, Gujarat", total_experience="5-7 Years", skills="API Procurement,Regulatory Compliance,Vendor Audit,SAP,Pharma Procurement", education_level="Graduation/Diploma", degree="B.Pharm", field_of_study="Pharmacy", university="GTU", passing_year="2017", is_registered=True, registration_step=8),
    dict(name="Nita Joshi", phone="9800000049", email="nita.joshi@demo.in", gender="Female", experience_type="experienced", profile_method="ai", preferred_departments="Supply Chain", preferred_industries="Food Processing", current_designation="Logistics Coordinator", current_location="Rajkot, Gujarat", total_experience="2-4 Years", skills="Logistics,3PL Management,Freight,SAP,OTIF", education_level="Graduation/Diploma", degree="B.B.A.", field_of_study="Business Administration", university="Saurashtra University", passing_year="2020", is_registered=True, registration_step=8),
    dict(name="Poonam Vasava", phone="9800000050", email="poonam.vasava@demo.in", gender="Female", experience_type="experienced", profile_method="manual", preferred_departments="Store / Inventory", preferred_industries="Engineering", current_designation="Store Executive", current_location="Ahmedabad, Gujarat", total_experience="2-4 Years", skills="Inventory Management,ERP,FIFO/LIFO,GRN,MS Excel", education_level="Graduation/Diploma", degree="B.Com", field_of_study="Commerce", university="Gujarat University", passing_year="2020", is_registered=True, registration_step=8),
    # ── Marketing (51–58) ─────────────────────────────────────────────────────
    dict(name="Tejas Bhatt", phone="9800000051", email="tejas.bhatt@demo.in", gender="Male", experience_type="experienced", profile_method="ai", preferred_departments="Marketing", preferred_industries="Engineering", current_designation="Digital Marketing Executive", current_location="Ahmedabad, Gujarat", total_experience="2-4 Years", skills="Digital Marketing,SEO,Google Ads,LinkedIn,Social Media", education_level="Masters/Post-Graduation", degree="MBA Marketing", field_of_study="Marketing", university="GTU", passing_year="2021", is_registered=True, registration_step=8),
    dict(name="Uday Shah", phone="9800000052", email="uday.shah@demo.in", gender="Male", experience_type="experienced", profile_method="manual", preferred_departments="Marketing", preferred_industries="Food Processing", current_designation="Brand Manager", current_location="Mumbai, Maharashtra", total_experience="5-7 Years", skills="Brand Management,FMCG Marketing,Trade Marketing,BTL Activities,Agency Management", education_level="Masters/Post-Graduation", degree="MBA Marketing", field_of_study="Marketing", university="Mumbai University", passing_year="2017", is_registered=True, registration_step=8),
    dict(name="Alpa Patel", phone="9800000053", email="alpa.patel@demo.in", gender="Female", experience_type="experienced", profile_method="ai", preferred_departments="Marketing", preferred_industries="Pharmaceutical", current_designation="Medical Marketing Executive", current_location="Ahmedabad, Gujarat", total_experience="3-5 Years", skills="Pharmaceutical Marketing,Doctor Engagement,Campaign Management,CRM,Market Research", education_level="Graduation/Diploma", degree="B.Pharm", field_of_study="Pharmacy", university="GTU", passing_year="2019", is_registered=True, registration_step=8),
    dict(name="Bhavna Rana", phone="9800000054", email="bhavna.rana@demo.in", gender="Female", experience_type="fresher", profile_method="manual", preferred_departments="Marketing", preferred_industries="Textile", current_designation="Marketing Intern", current_location="Surat, Gujarat", total_experience="<1 Year", skills="Social Media,Content Writing,Canva,MS Office,Communication", education_level="Graduation/Diploma", degree="B.B.A.", field_of_study="Business Administration", university="Veer Narmad South Gujarat University", passing_year="2024", is_registered=True, registration_step=8),
    # ── EHS & Safety (55–60) ─────────────────────────────────────────────────
    dict(name="Chandni Trivedi", phone="9800000055", email="chandni.trivedi@demo.in", gender="Female", experience_type="experienced", profile_method="manual", preferred_departments="EHS", preferred_industries="Chemicals", current_designation="EHS Officer", current_location="Vadodara, Gujarat", total_experience="3-5 Years", skills="EHS Management,ISO 14001,OHSAS 18001,Safety Audits,Permit to Work", education_level="Graduation/Diploma", degree="B.E. Chemical", field_of_study="Chemical Engineering", university="GTU", passing_year="2019", is_registered=True, registration_step=8),
    dict(name="Disha Mehta", phone="9800000056", email="disha.mehta@demo.in", gender="Female", experience_type="experienced", profile_method="ai", preferred_departments="EHS", preferred_industries="Pharmaceutical", current_designation="Environment Officer", current_location="Ahmedabad, Gujarat", total_experience="2-4 Years", skills="Environmental Compliance,Waste Management,ISO 14001,EHS Reporting,Legislation", education_level="Masters/Post-Graduation", degree="M.Sc Environmental Science", field_of_study="Environmental Science", university="Gujarat University", passing_year="2020", is_registered=True, registration_step=8),
    dict(name="Falguni Joshi", phone="9800000057", email="falguni.joshi@demo.in", gender="Female", experience_type="experienced", profile_method="manual", preferred_departments="EHS", preferred_industries="Engineering", current_designation="Safety Manager", current_location="Ahmedabad, Gujarat", total_experience="7-10 Years", skills="NEBOSH,Safety Audits,HIRA,PTW,ISO 45001", education_level="Masters/Post-Graduation", degree="M.Tech Industrial Safety", field_of_study="Industrial Safety", university="GTU", passing_year="2015", is_registered=True, registration_step=8),
    # ── Tool Room (58–63) ────────────────────────────────────────────────────
    dict(name="Gaurav Modi", phone="9800000058", email="gaurav.modi@demo.in", gender="Male", experience_type="experienced", profile_method="manual", preferred_departments="Tool Room", preferred_industries="Automobile", current_designation="Tool & Die Maker", current_location="Rajkot, Gujarat", total_experience="5-7 Years", skills="Tool Making,EDM,Wire Cut,Jig & Fixture,Surface Grinding", education_level="Graduation/Diploma", degree="ITI Tool & Die", field_of_study="Tool & Die Making", university="NCVT", passing_year="2017", is_registered=True, registration_step=8),
    dict(name="Harsh Sharma", phone="9800000059", email="harsh.sharma@demo.in", gender="Male", experience_type="experienced", profile_method="ai", preferred_departments="Tool Room", preferred_industries="Engineering", current_designation="CNC Programmer", current_location="Ahmedabad, Gujarat", total_experience="3-5 Years", skills="CNC Programming,G-code,M-code,SolidCAM,Mastercam", education_level="Graduation/Diploma", degree="Diploma Mechanical", field_of_study="Mechanical", university="GSBPB", passing_year="2019", is_registered=True, registration_step=8),
    dict(name="Ila Raval", phone="9800000060", email="ila.raval@demo.in", gender="Female", experience_type="experienced", profile_method="manual", preferred_departments="Tool Room", preferred_industries="Plastic", current_designation="Mould Design Engineer", current_location="Surat, Gujarat", total_experience="3-5 Years", skills="Mould Design,SolidWorks,MoldFlow,DFM,Plastic Mould", education_level="Graduation/Graduation/Diploma", degree="B.E. Mechanical", field_of_study="Mechanical", university="GTU", passing_year="2019", is_registered=True, registration_step=8),
    # ── Senior / Leadership roles (61–73) ─────────────────────────────────────
    dict(name="Yogesh Patel", phone="9800000061", email="yogesh.patel@demo.in", gender="Male", experience_type="experienced", profile_method="manual", preferred_departments="Production", preferred_industries="Engineering", current_designation="Vice President – Operations", current_location="Ahmedabad, Gujarat", total_experience="10+ Years", skills="Operations Management,Lean Six Sigma,P&L,Leadership,Multi-plant", education_level="Masters/Post-Graduation", degree="B.E. + MBA", field_of_study="Engineering + Management", university="IIM Ahmedabad", passing_year="2011", is_registered=True, registration_step=8),
    dict(name="Zankar Bhatt", phone="9800000062", email="zankar.bhatt@demo.in", gender="Male", experience_type="experienced", profile_method="ai", preferred_departments="Sales", preferred_industries="Engineering", current_designation="National Sales Manager", current_location="Ahmedabad, Gujarat", total_experience="10+ Years", skills="National Sales,Key Accounts,P&L,Team Building,Strategic Planning", education_level="Masters/Post-Graduation", degree="MBA Marketing", field_of_study="Marketing", university="XLRI", passing_year="2011", is_registered=True, registration_step=8),
    dict(name="Wasim Khan", phone="9800000063", email="wasim.khan@demo.in", gender="Male", experience_type="experienced", profile_method="manual", preferred_departments="Quality", preferred_industries="Automobile", current_designation="General Manager – Quality", current_location="Pune, Maharashtra", total_experience="10+ Years", skills="IATF 16949,VDA 6.3,APQP,Customer Complaint,Quality Systems", education_level="Masters/Post-Graduation", degree="M.Tech Quality", field_of_study="Quality", university="Pune University", passing_year="2010", is_registered=True, registration_step=8),
    dict(name="Vishal Chauhan", phone="9800000064", email="vishal.chauhan@demo.in", gender="Male", experience_type="experienced", profile_method="ai", preferred_departments="Maintenance", preferred_industries="Engineering", current_designation="Head – Maintenance", current_location="Ahmedabad, Gujarat", total_experience="10+ Years", skills="Maintenance Strategy,TPM,Reliability,Budget Management,CMMS", education_level="Masters/Post-Graduation", degree="M.Tech Maintenance", field_of_study="Maintenance Engineering", university="NIT Surat", passing_year="2012", is_registered=True, registration_step=8),
    dict(name="Vinay Pandya", phone="9800000065", email="vinay.pandya@demo.in", gender="Male", experience_type="experienced", profile_method="manual", preferred_departments="Design", preferred_industries="Automobile", current_designation="Chief Design Engineer", current_location="Pune, Maharashtra", total_experience="10+ Years", skills="CATIA V5/V6,NX CAD,DMU,Tolerance Analysis,Global Collaboration", education_level="Masters/Post-Graduation", degree="M.Tech Design", field_of_study="Design Engineering", university="IIT Bombay", passing_year="2010", is_registered=True, registration_step=8),
    # ── More fresh graduates (66–79) ─────────────────────────────────────────
    dict(name="Arun Solanki", phone="9800000066", email="arun.solanki@demo.in", gender="Male", experience_type="fresher", profile_method="ai", preferred_departments="Automation", preferred_industries="Engineering", current_designation="Graduate Trainee – Automation", current_location="Ahmedabad, Gujarat", total_experience="<1 Year", skills="PLC Basics,SCADA Basics,C Programming,Electrical,IoT", education_level="Graduation/Diploma", degree="B.E. Electronics", field_of_study="Electronics", university="GTU", passing_year="2025", is_registered=True, registration_step=8),
    dict(name="Jyoti Parmar", phone="9800000067", email="jyoti.parmar@demo.in", gender="Female", experience_type="fresher", profile_method="manual", preferred_departments="Quality", preferred_industries="Food Processing", current_designation="Quality Trainee", current_location="Rajkot, Gujarat", total_experience="<1 Year", skills="Quality Basics,HACCP,Lab Testing,Documentation,MS Office", education_level="Graduation/Diploma", degree="B.Sc Chemistry", field_of_study="Chemistry", university="Saurashtra University", passing_year="2025", is_registered=True, registration_step=8),
    dict(name="Punit Desai", phone="9800000068", email="punit.desai@demo.in", gender="Male", experience_type="fresher", profile_method="ai", preferred_departments="Human Resources", preferred_industries="Engineering", current_designation="HR Graduate", current_location="Surat, Gujarat", total_experience="<1 Year", skills="Recruitment,Communication,MS Office,Social Media,Documentation", education_level="Masters/Post-Graduation", degree="MBA HR", field_of_study="Human Resources", university="GTU", passing_year="2025", is_registered=True, registration_step=8),
    dict(name="Yamini Shah", phone="9800000069", email="yamini.shah@demo.in", gender="Female", experience_type="fresher", profile_method="manual", preferred_departments="Finance & Accounts", preferred_industries="Pharmaceutical", current_designation="Junior Accounts Executive", current_location="Ahmedabad, Gujarat", total_experience="<1 Year", skills="Tally,GST Basics,MS Excel,Accounting,Data Entry", education_level="Graduation/Diploma", degree="B.Com", field_of_study="Commerce", university="Gujarat University", passing_year="2025", is_registered=True, registration_step=8),
    dict(name="Zahra Shaikh", phone="9800000070", email="zahra.shaikh@demo.in", gender="Female", experience_type="fresher", profile_method="ai", preferred_departments="Marketing", preferred_industries="Food Processing", current_designation="Marketing Graduate", current_location="Vadodara, Gujarat", total_experience="<1 Year", skills="Digital Marketing,Canva,Social Media,Content Writing,MS Office", education_level="Masters/Post-Graduation", degree="MBA Marketing", field_of_study="Marketing", university="MSU Baroda", passing_year="2025", is_registered=True, registration_step=8),
    dict(name="Akash Rana", phone="9800000071", email="akash.rana@demo.in", gender="Male", experience_type="fresher", profile_method="manual", preferred_departments="Production", preferred_industries="Automobile", current_designation="Graduate Trainee Engineer", current_location="Pune, Maharashtra", total_experience="<1 Year", skills="Manufacturing,CAD Basics,Quality Tools,Safety,MS Office", education_level="Graduation/Diploma", degree="B.E. Mechanical", field_of_study="Mechanical Engineering", university="Pune University", passing_year="2025", is_registered=True, registration_step=8),
    dict(name="Bhavin Trivedi", phone="9800000072", email="bhavin.trivedi@demo.in", gender="Male", experience_type="fresher", profile_method="ai", preferred_departments="Design", preferred_industries="Engineering", current_designation="Trainee Design Engineer", current_location="Ahmedabad, Gujarat", total_experience="<1 Year", skills="SolidWorks,AutoCAD,GD&T Basics,MS Office,Engineering Drawing", education_level="Graduation/Diploma", degree="B.E. Mechanical", field_of_study="Mechanical Engineering", university="GTU", passing_year="2025", is_registered=True, registration_step=8),
    dict(name="Chetna Joshi", phone="9800000073", email="chetna.joshi@demo.in", gender="Female", experience_type="fresher", profile_method="manual", preferred_departments="Supply Chain", preferred_industries="Food Processing", current_designation="Supply Chain Graduate", current_location="Ahmedabad, Gujarat", total_experience="<1 Year", skills="Supply Chain Basics,SAP Basics,Logistics,MS Excel,Communication", education_level="Masters/Post-Graduation", degree="MBA Operations", field_of_study="Operations", university="GTU", passing_year="2025", is_registered=True, registration_step=8),
    # ── Mid-career diverse (74–88) ────────────────────────────────────────────
    dict(name="Dhruv Mehta", phone="9800000074", email="dhruv.mehta@demo.in", gender="Male", experience_type="experienced", profile_method="manual", preferred_departments="Automation", preferred_industries="Pharmaceutical", current_designation="Validation Engineer", current_location="Ahmedabad, Gujarat", total_experience="3-5 Years", skills="Validation,CSV,GAMP5,IQ OQ PQ,21 CFR Part 11", education_level="Graduation/Diploma", degree="B.E. Electronics", field_of_study="Electronics", university="GTU", passing_year="2020", is_registered=True, registration_step=8),
    dict(name="Eva Solanki", phone="9800000075", email="eva.solanki@demo.in", gender="Female", experience_type="experienced", profile_method="ai", preferred_departments="Human Resources", preferred_industries="Automobile", current_designation="Learning & Development Manager", current_location="Pune, Maharashtra", total_experience="5-7 Years", skills="L&D,Training Needs Analysis,E-learning,Competency Framework,HRMS", education_level="Masters/Post-Graduation", degree="MBA HR", field_of_study="Human Resources", university="Symbiosis", passing_year="2018", is_registered=True, registration_step=8),
    dict(name="Fenil Shah", phone="9800000076", email="fenil.shah@demo.in", gender="Male", experience_type="experienced", profile_method="manual", preferred_departments="Sales", preferred_industries="Metal", current_designation="Regional Sales Manager – Steel", current_location="Ahmedabad, Gujarat", total_experience="7-10 Years", skills="Steel Sales,OEM Sales,Distributor Management,CRM,P&L", education_level="Masters/Post-Graduation", degree="MBA Marketing", field_of_study="Marketing", university="Gujarat University", passing_year="2016", is_registered=True, registration_step=8),
    dict(name="Gita Parmar", phone="9800000077", email="gita.parmar@demo.in", gender="Female", experience_type="experienced", profile_method="ai", preferred_departments="Quality", preferred_industries="Metal", current_designation="QC Manager – Castings", current_location="Rajkot, Gujarat", total_experience="7-10 Years", skills="Casting Inspection,CMM,IATF,8D,Customer Quality", education_level="Graduation/Diploma", degree="B.E. Metallurgy", field_of_study="Metallurgy", university="GTU", passing_year="2015", is_registered=True, registration_step=8),
    dict(name="Harshit Modi", phone="9800000078", email="harshit.modi@demo.in", gender="Male", experience_type="experienced", profile_method="manual", preferred_departments="Production", preferred_industries="Renewable Energy", current_designation="Production Supervisor – Solar Panels", current_location="Surat, Gujarat", total_experience="4-7 Years", skills="Solar Manufacturing,Production Planning,Quality Control,Team Management,OEE", education_level="Graduation/Diploma", degree="B.E. Electrical", field_of_study="Electrical Engineering", university="GTU", passing_year="2018", is_registered=True, registration_step=8),
    dict(name="Ishita Rana", phone="9800000079", email="ishita.rana@demo.in", gender="Female", experience_type="experienced", profile_method="ai", preferred_departments="Finance & Accounts", preferred_industries="Automobile", current_designation="Financial Controller", current_location="Pune, Maharashtra", total_experience="10+ Years", skills="Financial Control,IFRS,SAP FICO,Budgeting,Internal Audit", education_level="Masters/Post-Graduation", degree="CA", field_of_study="Chartered Accountancy", university="ICAI", passing_year="2013", is_registered=True, registration_step=8),
    dict(name="Jaydeep Trivedi", phone="9800000080", email="jaydeep.trivedi@demo.in", gender="Male", experience_type="experienced", profile_method="manual", preferred_departments="Maintenance", preferred_industries="Chemicals", current_designation="Sr. Instrumentation Engineer", current_location="Vadodara, Gujarat", total_experience="7-10 Years", skills="DCS,PLC,Field Instruments,Calibration,Safety Instrumented System", education_level="Graduation/Diploma", degree="B.E. Instrumentation", field_of_study="Instrumentation", university="GTU", passing_year="2015", is_registered=True, registration_step=8),
    dict(name="Kinjal Bhatt", phone="9800000081", email="kinjal.bhatt@demo.in", gender="Female", experience_type="experienced", profile_method="ai", preferred_departments="Design", preferred_industries="Pharmaceutical", current_designation="Regulatory Affairs Manager", current_location="Ahmedabad, Gujarat", total_experience="5-7 Years", skills="CTD Dossier,CDSCO,Drug Regulatory,eCTD,Regulatory Strategy", education_level="Masters/Post-Graduation", degree="M.Pharm Regulatory", field_of_study="Regulatory Affairs", university="GTU", passing_year="2017", is_registered=True, registration_step=8),
    dict(name="Lokesh Desai", phone="9800000082", email="lokesh.desai@demo.in", gender="Male", experience_type="experienced", profile_method="manual", preferred_departments="Production", preferred_industries="Chemicals", current_designation="Shift Incharge – Chemical Plant", current_location="Vadodara, Gujarat", total_experience="5-7 Years", skills="Chemical Plant Operations,DCS,Safety,SOP,Hazard Management", education_level="Graduation/Diploma", degree="B.E. Chemical", field_of_study="Chemical Engineering", university="GTU", passing_year="2017", is_registered=True, registration_step=8),
    dict(name="Meeta Joshi", phone="9800000083", email="meeta.joshi@demo.in", gender="Female", experience_type="experienced", profile_method="ai", preferred_departments="Human Resources", preferred_industries="Food Processing", current_designation="HRBP – Manufacturing", current_location="Rajkot, Gujarat", total_experience="5-7 Years", skills="HRBP,IR/ER,Labour Law,Talent Management,Engagement", education_level="Masters/Post-Graduation", degree="MBA HR", field_of_study="Human Resources", university="Saurashtra University", passing_year="2018", is_registered=True, registration_step=8),
    dict(name="Nilesh Solanki", phone="9800000084", email="nilesh2.solanki@demo.in", gender="Male", experience_type="experienced", profile_method="manual", preferred_departments="Marketing", preferred_industries="Engineering", current_designation="Product Marketing Manager", current_location="Ahmedabad, Gujarat", total_experience="5-7 Years", skills="B2B Marketing,Product Launch,Digital Marketing,Market Research,CRM", education_level="Masters/Post-Graduation", degree="MBA Marketing", field_of_study="Marketing", university="GTU", passing_year="2018", is_registered=True, registration_step=8),
    dict(name="Ojasvi Patel", phone="9800000085", email="ojasvi.patel@demo.in", gender="Female", experience_type="experienced", profile_method="ai", preferred_departments="Finance & Accounts", preferred_industries="Plastic", current_designation="Finance Executive", current_location="Surat, Gujarat", total_experience="2-4 Years", skills="Tally,GST,MIS,Bank Reconciliation,Budgeting", education_level="Masters/Post-Graduation", degree="M.Com", field_of_study="Commerce", university="Veer Narmad South Gujarat University", passing_year="2021", is_registered=True, registration_step=8),
    # ── Remaining diverse roles (86–100) ──────────────────────────────────────
    dict(name="Parth Modi", phone="9800000086", email="parth.modi@demo.in", gender="Male", experience_type="experienced", profile_method="manual", preferred_departments="Automation", preferred_industries="Automobile", current_designation="Controls Engineer", current_location="Pune, Maharashtra", total_experience="4-7 Years", skills="Allen Bradley,FactoryTalk,Rockwell Automation,HMI,Safety PLC", education_level="Graduation/Diploma", degree="B.E. Electrical", field_of_study="Electrical Engineering", university="Pune University", passing_year="2018", is_registered=True, registration_step=8),
    dict(name="Qureshi Arif", phone="9800000087", email="qureshi.arif@demo.in", gender="Male", experience_type="experienced", profile_method="ai", preferred_departments="EHS", preferred_industries="Metal", current_designation="Safety Officer", current_location="Rajkot, Gujarat", total_experience="3-5 Years", skills="Safety Audits,HIRA,Incident Investigation,Fire Safety,Legal Compliance", education_level="Graduation/Diploma", degree="Diploma Safety", field_of_study="Industrial Safety", university="GSBPB", passing_year="2019", is_registered=True, registration_step=8),
    dict(name="Riddhi Chaudhary", phone="9800000088", email="riddhi.chaudhary@demo.in", gender="Female", experience_type="experienced", profile_method="manual", preferred_departments="Supply Chain", preferred_industries="Automobile", current_designation="Materials Planning Manager", current_location="Pune, Maharashtra", total_experience="7-10 Years", skills="Material Planning,MRP,SAP MM,Supplier Coordination,S&OP", education_level="Masters/Post-Graduation", degree="MBA Operations", field_of_study="Operations", university="Pune University", passing_year="2015", is_registered=True, registration_step=8),
    dict(name="Swati Pandya", phone="9800000089", email="swati.pandya@demo.in", gender="Female", experience_type="experienced", profile_method="ai", preferred_departments="Quality", preferred_industries="Packaging", current_designation="Quality Assurance Manager", current_location="Ahmedabad, Gujarat", total_experience="7-10 Years", skills="ISO 9001,FMEA,Customer Audit,Quality Systems,Statistical Tools", education_level="Masters/Post-Graduation", degree="M.Tech Quality", field_of_study="Quality Management", university="GTU", passing_year="2014", is_registered=True, registration_step=8),
    dict(name="Tarun Raval", phone="9800000090", email="tarun.raval@demo.in", gender="Male", experience_type="experienced", profile_method="manual", preferred_departments="Maintenance", preferred_industries="Pharmaceutical", current_designation="Technical Services Engineer", current_location="Ahmedabad, Gujarat", total_experience="3-5 Years", skills="GMP Maintenance,Cleanroom,HVAC,Qualification,Calibration", education_level="Graduation/Diploma", degree="B.E. Mechanical", field_of_study="Mechanical Engineering", university="GTU", passing_year="2020", is_registered=True, registration_step=8),
    dict(name="Urmila Vasava", phone="9800000091", email="urmila.vasava@demo.in", gender="Female", experience_type="experienced", profile_method="ai", preferred_departments="Human Resources", preferred_industries="Engineering", current_designation="IR Manager", current_location="Vadodara, Gujarat", total_experience="7-10 Years", skills="Industrial Relations,Labour Law,Union Negotiations,Disciplinary Proceedings,Statutory Compliance", education_level="Masters/Post-Graduation", degree="LLB + MBA HR", field_of_study="Law & HR", university="MSU Baroda", passing_year="2014", is_registered=True, registration_step=8),
    dict(name="Vivek Gandhi", phone="9800000092", email="vivek.gandhi@demo.in", gender="Male", experience_type="experienced", profile_method="manual", preferred_departments="Purchase", preferred_industries="Engineering", current_designation="Procurement Head", current_location="Ahmedabad, Gujarat", total_experience="10+ Years", skills="Strategic Procurement,Vendor Development,SAP MM,Cost Reduction,Negotiation", education_level="Masters/Post-Graduation", degree="MBA Operations", field_of_study="Operations", university="NIRMA University", passing_year="2012", is_registered=True, registration_step=8),
    dict(name="Warda Shaikh", phone="9800000093", email="warda.shaikh@demo.in", gender="Female", experience_type="experienced", profile_method="ai", preferred_departments="Sales", preferred_industries="Pharmaceutical", current_designation="Area Sales Manager", current_location="Ahmedabad, Gujarat", total_experience="5-7 Years", skills="Pharma Sales,Oncology,KAM,Target Achievement,Team Leadership", education_level="Masters/Post-Graduation", degree="MBA Marketing", field_of_study="Marketing", university="GTU", passing_year="2017", is_registered=True, registration_step=8),
    dict(name="Xena Trivedi", phone="9800000094", email="xena.trivedi@demo.in", gender="Female", experience_type="experienced", profile_method="manual", preferred_departments="Design", preferred_industries="Packaging", current_designation="Senior Packaging Engineer", current_location="Mumbai, Maharashtra", total_experience="5-7 Years", skills="Structural Packaging,ArtiosCAD,Material Testing,Cost Reduction,Sustainability", education_level="Graduation/Diploma", degree="B.Tech Packaging", field_of_study="Packaging Technology", university="IIP Hyderabad", passing_year="2017", is_registered=True, registration_step=8),
    dict(name="Yash Sharma", phone="9800000095", email="yash.sharma@demo.in", gender="Male", experience_type="experienced", profile_method="ai", preferred_departments="Automation", preferred_industries="Renewable Energy", current_designation="Solar SCADA Engineer", current_location="Ahmedabad, Gujarat", total_experience="3-5 Years", skills="Solar SCADA,MODBUS,DNP3,Power BI,Python", education_level="Graduation/Diploma", degree="B.E. Electrical", field_of_study="Electrical Engineering", university="GTU", passing_year="2020", is_registered=True, registration_step=8),
    dict(name="Zoha Patel", phone="9800000096", email="zoha.patel@demo.in", gender="Female", experience_type="experienced", profile_method="manual", preferred_departments="Finance & Accounts", preferred_industries="Food Processing", current_designation="Chief Financial Officer", current_location="Ahmedabad, Gujarat", total_experience="10+ Years", skills="CFO,IFRS,Fundraising,Financial Strategy,IPO Preparation", education_level="Masters/Post-Graduation", degree="CA + MBA", field_of_study="Finance", university="ICAI", passing_year="2009", is_registered=True, registration_step=8),
    dict(name="Abhi Rathod", phone="9800000097", email="abhi.rathod@demo.in", gender="Male", experience_type="experienced", profile_method="ai", preferred_departments="EHS", preferred_industries="Automobile", current_designation="EHS Manager", current_location="Pune, Maharashtra", total_experience="7-10 Years", skills="ISO 45001,EHS Management Systems,Safety Culture,NFPA,Risk Assessment", education_level="Masters/Post-Graduation", degree="M.Tech Safety", field_of_study="Industrial Safety", university="SVNIT", passing_year="2015", is_registered=True, registration_step=8),
    dict(name="Bunty Shah", phone="9800000098", email="bunty.shah@demo.in", gender="Male", experience_type="experienced", profile_method="manual", preferred_departments="Production", preferred_industries="Metal", current_designation="Foundry Supervisor", current_location="Rajkot, Gujarat", total_experience="5-7 Years", skills="Sand Casting,Die Casting,Melt Control,Quality Control,Pattern Making", education_level="Graduation/Diploma", degree="Diploma Metallurgy", field_of_study="Metallurgy", university="GSBPB", passing_year="2018", is_registered=True, registration_step=8),
    dict(name="Charu Mehta", phone="9800000099", email="charu.mehta@demo.in", gender="Female", experience_type="experienced", profile_method="ai", preferred_departments="Marketing", preferred_industries="Engineering", current_designation="Content Marketing Manager", current_location="Ahmedabad, Gujarat", total_experience="4-7 Years", skills="B2B Content,SEO,LinkedIn Marketing,Thought Leadership,HubSpot", education_level="Masters/Post-Graduation", degree="MBA Marketing", field_of_study="Marketing", university="GTU", passing_year="2019", is_registered=True, registration_step=8),
    dict(name="Dev Joshi", phone="9800000100", email="dev.joshi@demo.in", gender="Male", experience_type="experienced", profile_method="manual", preferred_departments="Supply Chain", preferred_industries="Engineering", current_designation="Supply Chain Director", current_location="Ahmedabad, Gujarat", total_experience="10+ Years", skills="Supply Chain Strategy,S&OP,ERP Implementation,Vendor Ecosystem,Digital Supply Chain", education_level="Masters/Post-Graduation", degree="MBA Operations + B.E.", field_of_study="Engineering + Operations", university="IIM Calcutta", passing_year="2010", is_registered=True, registration_step=8),
]


# ---------------------------------------------------------------------------
# Dependency: get_db session
# ---------------------------------------------------------------------------
async def get_db() -> AsyncGenerator[AsyncSession, None]:
    async with async_session() as session:
        try:
            yield session
        finally:
            await session.close()


# ---------------------------------------------------------------------------
# Seed jobs (inserted once if the jobs table is empty)
# ---------------------------------------------------------------------------
_SEED_JOBS = [
    dict(title="Production Engineer", category="Production", location="Ahmedabad, Gujarat", job_type="Full-time", status="Active", vacancies=2, experience="2-4 Years", education="B.E. Mechanical", salary_type="Monthly", salary_min="18000", salary_max="25000", description="Oversee manufacturing operations, ensure quality standards are met, and optimise production processes. Coordinate with design and quality teams to achieve daily targets.", skills="Production planning, Quality control, Lean manufacturing"),
    dict(title="Senior Electrical Maintenance Engineer", category="Maintenance", location="Surat, Gujarat", job_type="Full-time", status="Active", vacancies=1, experience="4-7 Years", education="B.E. Electrical", salary_type="Monthly", salary_min="25000", salary_max="35000", description="Maintain and repair electrical systems including HT/LT panels, transformers, motors and PLC-controlled equipment. Ensure zero unplanned downtime.", skills="PLC programming, Electrical maintenance, HT/LT panels, Troubleshooting"),
    dict(title="Sales Executive – Industrial Products", category="Sales", location="Ahmedabad, Gujarat", job_type="Full-time", status="Active", vacancies=3, experience="1-3 Years", education="Any Graduate", salary_type="Monthly", salary_min="15000", salary_max="22000", description="Drive B2B sales of industrial machinery and components across Gujarat. Build and manage client relationships and achieve monthly targets.", skills="B2B Sales, Industrial products, Client management, CRM"),
    dict(title="Quality Control Inspector", category="Quality", location="Rajkot, Gujarat", job_type="Full-time", status="Active", vacancies=2, experience="2-5 Years", education="Diploma / B.E.", salary_type="Monthly", salary_min="14000", salary_max="20000", description="Inspect in-process and finished goods for quality conformance against drawings and standards. Maintain QC records and coordinate rejection analysis.", skills="QC inspection, ISO 9001, Micrometer, CMM, Report writing"),
    dict(title="Design Engineer – CAD/CAM", category="Design", location="Pune, Maharashtra", job_type="Full-time", status="Active", vacancies=1, experience="2-4 Years", education="B.E. Mechanical", salary_type="Monthly", salary_min="20000", salary_max="30000", description="Develop 3D models and detailed manufacturing drawings using SolidWorks. Work with production to resolve design issues and reduce cost.", skills="SolidWorks, AutoCAD, GD&T, Sheet metal design"),
    dict(title="Accounts Executive", category="Finance & Accounts", location="Vadodara, Gujarat", job_type="Full-time", status="Active", vacancies=1, experience="1-3 Years", education="B.Com", salary_type="Monthly", salary_min="15000", salary_max="20000", description="Handle accounts payable/receivable, GST returns, TDS, bank reconciliation and monthly MIS reporting.", skills="Tally ERP, GST, TDS, MS Excel, Bank reconciliation"),
    dict(title="HR Executive", category="Human Resources", location="Ahmedabad, Gujarat", job_type="Full-time", status="Active", vacancies=1, experience="1-2 Years", education="MBA HR / MSW", salary_type="Monthly", salary_min="14000", salary_max="18000", description="Manage end-to-end recruitment, on-boarding, attendance, leave management and employee engagement activities.", skills="Recruitment, HRMS, On-boarding, Communication"),
    dict(title="CNC Machine Operator", category="Production", location="Rajkot, Gujarat", job_type="Full-time", status="Active", vacancies=4, experience="1-3 Years", education="ITI", salary_type="Monthly", salary_min="10000", salary_max="15000", description="Operate CNC lathe and milling machines for precision component manufacturing. Set up tooling, perform first-off inspections and maintain production records.", skills="CNC operation, G-code, M-code, Precision measurement"),
    dict(title="Mechanical Maintenance Technician", category="Maintenance", location="Surat, Gujarat", job_type="Full-time", status="Active", vacancies=2, experience="2-4 Years", education="Diploma Mechanical / ITI", salary_type="Monthly", salary_min="14000", salary_max="18000", description="Perform preventive and breakdown maintenance on manufacturing equipment including conveyors, presses, injection moulding machines.", skills="Mechanical maintenance, Hydraulics, Pneumatics, Gearbox repair"),
    dict(title="Business Development Manager", category="Sales", location="Mumbai, Maharashtra", job_type="Full-time", status="Active", vacancies=1, experience="5-8 Years", education="MBA / B.E.", salary_type="Yearly", salary_min="600000", salary_max="900000", description="Identify new markets, build strategic partnerships and lead a team of sales executives. Drive revenue growth for the industrial division.", skills="Business development, Key account management, Strategic planning, CRM"),
    dict(title="Welding Supervisor", category="Production", location="Vadodara, Gujarat", job_type="Full-time", status="Active", vacancies=1, experience="5-8 Years", education="ITI / Diploma", salary_type="Monthly", salary_min="20000", salary_max="28000", description="Supervise MIG/TIG welding operations, ensure weld quality as per WPS, train junior welders and enforce safety protocols.", skills="MIG/TIG welding, WPS/PQR, Weld inspection, Team management"),
    dict(title="Purchase Officer", category="Purchase", location="Ahmedabad, Gujarat", job_type="Full-time", status="Active", vacancies=1, experience="2-5 Years", education="Any Graduate / MBA", salary_type="Monthly", salary_min="18000", salary_max="25000", description="Procure raw materials and components, manage approved vendor list, issue POs, negotiate pricing and ensure on-time delivery.", skills="Procurement, Vendor development, ERP, Cost negotiation"),
    dict(title="R&D Engineer – Plastics", category="Engineering", location="Surat, Gujarat", job_type="Full-time", status="Active", vacancies=1, experience="3-6 Years", education="B.E. Chemical / Plastics Technology", salary_type="Monthly", salary_min="22000", salary_max="32000", description="Develop new plastic compounds and improve product formulations. Conduct material testing, document results and coordinate with production for trials.", skills="Polymer chemistry, Material testing, FTIR, Melt flow index, R&D documentation"),
    dict(title="Marketing Executive – Digital", category="Marketing", location="Ahmedabad, Gujarat", job_type="Full-time", status="Active", vacancies=1, experience="1-3 Years", education="MBA Marketing / BBA", salary_type="Monthly", salary_min="15000", salary_max="22000", description="Plan and execute digital marketing campaigns, manage social media channels, generate B2B leads and track campaign performance.", skills="Digital marketing, SEO, Google Ads, LinkedIn, Social media"),
    dict(title="Store / Inventory Executive", category="Store / Inventory", location="Rajkot, Gujarat", job_type="Full-time", status="Active", vacancies=1, experience="2-4 Years", education="Any Graduate", salary_type="Monthly", salary_min="13000", salary_max="18000", description="Manage warehouse inventory, track stock levels, handle GRN/GIN, coordinate with production and procurement teams.", skills="Inventory management, ERP, MS Excel, FIFO/LIFO"),
    dict(title="Vice President – Operations", category="Executive Management", location="Ahmedabad, Gujarat", job_type="Full-time", status="Active", vacancies=1, experience="12+ Years", education="B.E. / MBA", salary_type="Yearly", salary_min="1500000", salary_max="2000000", description="Lead plant operations across multiple units, drive operational excellence, P&L ownership and implement lean/six sigma initiatives.", skills="Operations management, Lean Six Sigma, P&L, Leadership, Multi-plant"),
    dict(title="EHS Officer", category="EHS", location="Surat, Gujarat", job_type="Full-time", status="Active", vacancies=1, experience="3-5 Years", education="Diploma / B.E. + EHS certification", salary_type="Monthly", salary_min="18000", salary_max="25000", description="Implement EHS management system, conduct safety audits and training, manage accident investigations and ensure statutory compliance.", skills="EHS management, ISO 14001, OHSAS 18001, Safety audits, Permit to work"),
    dict(title="Tool & Die Maker", category="Tool Room", location="Rajkot, Gujarat", job_type="Full-time", status="Active", vacancies=2, experience="3-6 Years", education="ITI / Diploma", salary_type="Monthly", salary_min="16000", salary_max="22000", description="Fabricate precision tools, dies, jigs and fixtures using conventional and CNC machines. Maintain and repair press tools.", skills="Tool making, EDM, Wire cut, Jig & fixture, Surface grinding"),
    dict(title="Automation Engineer – PLC/SCADA", category="Automation", location="Pune, Maharashtra", job_type="Full-time", status="Active", vacancies=1, experience="3-5 Years", education="B.E. Electrical / Electronics", salary_type="Monthly", salary_min="28000", salary_max="40000", description="Design and commission automation solutions using Siemens / Allen Bradley PLC, SCADA and HMI. Support integration of Industry 4.0 technologies.", skills="Siemens S7 PLC, Allen Bradley, SCADA, HMI, Industry 4.0"),
    dict(title="Supply Chain Executive", category="Supply Chain", location="Delhi, NCR", job_type="Full-time", status="Active", vacancies=1, experience="2-4 Years", education="MBA / B.E.", salary_type="Monthly", salary_min="20000", salary_max="28000", description="Coordinate end-to-end supply chain activities, optimise logistics costs, manage 3PL vendors and ensure OTIF delivery.", skills="Supply chain, SAP MM, Logistics, 3PL management, S&OP"),
    dict(title="Junior Accountant", category="Finance & Accounts", location="Ahmedabad, Gujarat", job_type="Full-time", status="Active", vacancies=2, experience="0-1 Years", education="B.Com", salary_type="Monthly", salary_min="10000", salary_max="14000", description="Assist in day-to-day accounting entries, bank reconciliation, invoice processing and petty cash management.", skills="Tally, MS Excel, Basic accounting"),
    dict(title="Senior Quality Manager", category="Quality", location="Pune, Maharashtra", job_type="Full-time", status="Active", vacancies=1, experience="8-12 Years", education="B.E. + Quality certifications", salary_type="Monthly", salary_min="50000", salary_max="70000", description="Lead quality function, drive IATF 16949 / ISO 9001 compliance, customer complaint resolution and supplier quality development.", skills="IATF 16949, PPAP, FMEA, SPC, 8D problem solving, Supplier quality"),
    dict(title="Packaging Design Engineer", category="Design", location="Ahmedabad, Gujarat", job_type="Full-time", status="Active", vacancies=1, experience="2-4 Years", education="B.E. / Diploma", salary_type="Monthly", salary_min="18000", salary_max="26000", description="Design packaging structures for FMCG and industrial products. Conduct drop/compression testing and optimise packaging costs.", skills="ArtiosCAD, AutoCAD, Packaging testing, Cost optimisation"),
    dict(title="Production Supervisor – Injection Moulding", category="Production", location="Surat, Gujarat", job_type="Full-time", status="Active", vacancies=2, experience="4-7 Years", education="Diploma Plastics / Mechanical", salary_type="Monthly", salary_min="22000", salary_max="30000", description="Supervise injection moulding operations, manage shift team, ensure OEE targets and handle mould change-over activities.", skills="Injection moulding, OEE, Mould setting, Shift management"),
]

_PLASTIC_JOBS = [
    dict(title="Production Manager – Injection Moulding", category="Production", location="Surat, Gujarat", job_type="Full-time", status="Active", vacancies=1, experience="7-10 Years", education="Diploma / B.E. Plastics", salary_type="Monthly", salary_min="35000", salary_max="50000", description="Lead injection moulding department, manage OEE targets and mould change-over. Ensure zero-defect delivery to automotive clients.", skills="Injection moulding, OEE, Lean manufacturing, Team management"),
    dict(title="Quality Engineer – Plastics", category="Quality", location="Surat, Gujarat", job_type="Full-time", status="Active", vacancies=2, experience="2-5 Years", education="Diploma / B.E.", salary_type="Monthly", salary_min="18000", salary_max="26000", description="Implement quality control plans, conduct process audits, coordinate customer complaints and drive corrective actions.", skills="QCP, PPAP, APQP, 8D, Plastic part inspection"),
    dict(title="Process Engineer – Blown Film Extrusion", category="Engineering", location="Surat, Gujarat", job_type="Full-time", status="Active", vacancies=1, experience="3-6 Years", education="B.E. Chemical / Plastics Technology", salary_type="Monthly", salary_min="22000", salary_max="30000", description="Optimise blown film extrusion processes, trial new resin formulations and improve film quality metrics including gauge and mechanical properties.", skills="Blown film, Extrusion, Resin trials, Process optimisation"),
    dict(title="Maintenance Fitter – Hydraulics", category="Maintenance", location="Surat, Gujarat", job_type="Full-time", status="Active", vacancies=2, experience="2-4 Years", education="ITI / Diploma", salary_type="Monthly", salary_min="12000", salary_max="16000", description="Carry out preventive and breakdown maintenance on hydraulic injection moulding machines and auxiliary equipment.", skills="Hydraulics, Injection moulding maintenance, Mechanical fitting"),
    dict(title="Shift Sales Coordinator", category="Sales", location="Surat, Gujarat", job_type="Part-time", status="Active", vacancies=1, experience="0-1 Years", education="Any Graduate", salary_type="Monthly", salary_min="8000", salary_max="12000", description="Coordinate customer orders, follow up on dispatches and support the sales team on a part-time shift basis.", skills="MS Excel, Communication, Order management"),
]

_FOOD_JOBS = [
    dict(title="Production Supervisor – Food Processing", category="Production", location="Rajkot, Gujarat", job_type="Full-time", status="Active", vacancies=2, experience="3-6 Years", education="B.Tech Food Technology / B.Sc", salary_type="Monthly", salary_min="20000", salary_max="28000", description="Supervise food processing and packaging lines, ensure GMP/HACCP compliance, manage shift team and achieve daily production targets.", skills="GMP, HACCP, Food processing, Shift management"),
    dict(title="QA & Compliance Executive", category="Quality", location="Rajkot, Gujarat", job_type="Full-time", status="Active", vacancies=1, experience="2-4 Years", education="B.Tech Food / B.Sc Chemistry", salary_type="Monthly", salary_min="18000", salary_max="24000", description="Monitor product quality, conduct lab testing, manage FSSAI documentation and support third-party food safety audits.", skills="FSSAI, HACCP, Lab testing, Audit management"),
    dict(title="Machine Operator – Packaging Line", category="Production", location="Rajkot, Gujarat", job_type="Contract", status="Active", vacancies=3, experience="0-2 Years", education="ITI / 12th Pass", salary_type="Monthly", salary_min="9000", salary_max="12000", description="Operate automated packaging machines (pouch filling, sealing, labelling) on a contractual basis. Perform basic quality checks.", skills="Packaging machines, Machine operation, Quality checks"),
    dict(title="Purchase Manager – Raw Materials", category="Purchase", location="Rajkot, Gujarat", job_type="Full-time", status="Active", vacancies=1, experience="5-8 Years", education="MBA / Any Graduate", salary_type="Monthly", salary_min="28000", salary_max="38000", description="Manage procurement of food-grade raw materials and packaging. Develop vendors, negotiate pricing and ensure regulatory compliance of materials.", skills="Procurement, Food-grade materials, Vendor development, ERP"),
    dict(title="Food Technologist – R&D", category="Engineering", location="Rajkot, Gujarat", job_type="Full-time", status="Active", vacancies=1, experience="2-4 Years", education="B.Tech Food Technology", salary_type="Monthly", salary_min="20000", salary_max="28000", description="Develop new food product formulations, conduct shelf-life trials, prepare product specifications and support FSSAI regulatory submissions.", skills="Product development, Shelf-life trials, Formulation, Regulatory"),
]

_PHARMA_JOBS = [
    dict(title="Regulatory Affairs Executive", category="Quality", location="Ahmedabad, Gujarat", job_type="Full-time", status="Active", vacancies=1, experience="2-4 Years", education="B.Pharm / M.Pharm", salary_type="Monthly", salary_min="22000", salary_max="30000", description="Prepare and submit drug registration dossiers, maintain regulatory files and coordinate with CDSCO and international regulatory agencies.", skills="CTD dossier, CDSCO, Drug registration, Regulatory submissions"),
    dict(title="Quality Analyst – Microbiology", category="Quality", location="Ahmedabad, Gujarat", job_type="Full-time", status="Active", vacancies=2, experience="1-3 Years", education="B.Sc / M.Sc Microbiology", salary_type="Monthly", salary_min="15000", salary_max="22000", description="Perform microbiological testing of pharmaceutical products, raw materials and water systems as per pharmacopoeia specifications.", skills="Microbiology, Sterility testing, Environmental monitoring, GLP"),
    dict(title="Production Chemist", category="Production", location="Ahmedabad, Gujarat", job_type="Contract", status="Active", vacancies=2, experience="1-2 Years", education="B.Pharm / B.Sc Chemistry", salary_type="Monthly", salary_min="14000", salary_max="18000", description="Execute batch manufacturing records for oral solid dosages and assist in API synthesis stages under cGMP conditions.", skills="cGMP, BMR, Oral solid dosage, API manufacturing"),
    dict(title="Medical Sales Representative", category="Sales", location="Ahmedabad, Gujarat", job_type="Full-time", status="Active", vacancies=3, experience="1-3 Years", education="B.Pharm / Life Science Graduate", salary_type="Monthly", salary_min="18000", salary_max="25000", description="Promote pharmaceutical products to doctors, chemists and hospitals across the designated territory to achieve monthly prescription targets.", skills="Pharmaceutical sales, Doctor visits, Territory management"),
]

_AUTO_JOBS = [
    dict(title="Welding Operator – Spot & MIG", category="Production", location="Pune, Maharashtra", job_type="Part-time", status="Active", vacancies=2, experience="1-3 Years", education="ITI Welding", salary_type="Monthly", salary_min="10000", salary_max="14000", description="Operate spot welding and MIG welding equipment for automotive sheet metal sub-assemblies on a part-time shift.", skills="Spot welding, MIG welding, Sheet metal, Quality checks"),
    dict(title="Senior Design Engineer – Sheet Metal", category="Design", location="Pune, Maharashtra", job_type="Full-time", status="Active", vacancies=1, experience="4-7 Years", education="B.E. Mechanical", salary_type="Monthly", salary_min="30000", salary_max="42000", description="Design sheet metal components and welded assemblies using CATIA V5. Manage DFM reviews and tooling development for automotive clients.", skills="CATIA V5, SolidWorks, Sheet metal DFM, GD&T, DFMEA"),
    dict(title="Quality Inspector – Automotive", category="Quality", location="Pune, Maharashtra", job_type="Full-time", status="Active", vacancies=2, experience="2-5 Years", education="Diploma / B.E.", salary_type="Monthly", salary_min="16000", salary_max="22000", description="Inspect automotive components using CMM and hand gauges against control plans. Manage PPM targets and customer complaints.", skills="CMM, IATF 16949, Control plan, PPM management"),
    dict(title="Production Team Leader – Press Shop", category="Production", location="Pune, Maharashtra", job_type="Full-time", status="Active", vacancies=1, experience="5-7 Years", education="Diploma / B.E. Mechanical", salary_type="Monthly", salary_min="25000", salary_max="32000", description="Lead press shop operations including deep drawing, blanking and forming. Manage a team of 15 operators and achieve hourly targets.", skills="Press shop, Deep drawing, Die setting, Team management"),
    dict(title="Supply Chain Manager – Automotive", category="Supply Chain", location="Pune, Maharashtra", job_type="Full-time", status="Active", vacancies=1, experience="6-10 Years", education="MBA / B.E.", salary_type="Yearly", salary_min="700000", salary_max="1000000", description="Manage automotive supply chain, ensure OTIF delivery to OEMs, optimise inventory and develop strategic tier-2 suppliers.", skills="Automotive supply chain, OTIF, SAP, JIT, Supplier development"),
]


# ---------------------------------------------------------------------------
# Init: create tables + safe column migration + seed demo data
# ---------------------------------------------------------------------------
async def init_db() -> None:
    from auth import hash_password

    async with engine.begin() as conn:
        await conn.run_sync(Base.metadata.create_all)
        # Safe migration: add new employer columns if they don't exist yet
        for stmt in [
            "ALTER TABLE employers ADD COLUMN IF NOT EXISTS company_website VARCHAR(255) NOT NULL DEFAULT ''",
            "ALTER TABLE employers ADD COLUMN IF NOT EXISTS industry VARCHAR(255) NOT NULL DEFAULT ''",
            "ALTER TABLE employers ADD COLUMN IF NOT EXISTS company_size VARCHAR(50) NOT NULL DEFAULT ''",
            "ALTER TABLE jobs ADD COLUMN IF NOT EXISTS category VARCHAR(100) NOT NULL DEFAULT ''",
            "ALTER TABLE jobs ADD COLUMN IF NOT EXISTS status VARCHAR(50) NOT NULL DEFAULT 'Draft'",
            "ALTER TABLE jobs ADD COLUMN IF NOT EXISTS vacancies INTEGER NOT NULL DEFAULT 1",
            "ALTER TABLE jobs ADD COLUMN IF NOT EXISTS experience VARCHAR(100) NOT NULL DEFAULT ''",
            "ALTER TABLE jobs ADD COLUMN IF NOT EXISTS education VARCHAR(100) NOT NULL DEFAULT ''",
            "ALTER TABLE jobs ADD COLUMN IF NOT EXISTS salary_type VARCHAR(50) NOT NULL DEFAULT 'Monthly'",
            "ALTER TABLE jobs ADD COLUMN IF NOT EXISTS deadline VARCHAR(20)",
            "ALTER TABLE employer_sub_users ADD COLUMN IF NOT EXISTS hashed_password VARCHAR(255)",
            "ALTER TABLE employers ADD COLUMN IF NOT EXISTS location VARCHAR(255) NOT NULL DEFAULT ''",
            "ALTER TABLE employers ADD COLUMN IF NOT EXISTS sub_industries TEXT NOT NULL DEFAULT ''",
            "ALTER TABLE employers ADD COLUMN IF NOT EXISTS company_type VARCHAR(100) NOT NULL DEFAULT ''",
            "ALTER TABLE employers ADD COLUMN IF NOT EXISTS year_founded VARCHAR(10) NOT NULL DEFAULT ''",
            "ALTER TABLE employers ADD COLUMN IF NOT EXISTS key_products TEXT NOT NULL DEFAULT ''",
            "ALTER TABLE employers ADD COLUMN IF NOT EXISTS gst_number VARCHAR(50) NOT NULL DEFAULT ''",
            "ALTER TABLE employers ADD COLUMN IF NOT EXISTS pan_number VARCHAR(50) NOT NULL DEFAULT ''",
            "ALTER TABLE employers ADD COLUMN IF NOT EXISTS head_office_address TEXT NOT NULL DEFAULT ''",
            "ALTER TABLE employers ADD COLUMN IF NOT EXISTS factory_address TEXT NOT NULL DEFAULT ''",
            "ALTER TABLE employers ADD COLUMN IF NOT EXISTS about_company TEXT NOT NULL DEFAULT ''",
            "ALTER TABLE employers ADD COLUMN IF NOT EXISTS banner_image VARCHAR(500) NOT NULL DEFAULT ''",
            "ALTER TABLE employers ADD COLUMN IF NOT EXISTS logo_image VARCHAR(500) NOT NULL DEFAULT ''",
            "ALTER TABLE employers ADD COLUMN IF NOT EXISTS gst_certificate VARCHAR(500) NOT NULL DEFAULT ''",
            "ALTER TABLE employers ADD COLUMN IF NOT EXISTS pan_document VARCHAR(500) NOT NULL DEFAULT ''",
            # Candidate extended profile columns
            "ALTER TABLE candidates ADD COLUMN IF NOT EXISTS email VARCHAR(255) NOT NULL DEFAULT ''",
            "ALTER TABLE candidates ADD COLUMN IF NOT EXISTS gender VARCHAR(20) NOT NULL DEFAULT ''",
            "ALTER TABLE candidates ADD COLUMN IF NOT EXISTS experience_type VARCHAR(20) NOT NULL DEFAULT ''",
            "ALTER TABLE candidates ADD COLUMN IF NOT EXISTS profile_method VARCHAR(20) NOT NULL DEFAULT ''",
            "ALTER TABLE candidates ADD COLUMN IF NOT EXISTS preferred_departments TEXT NOT NULL DEFAULT ''",
            "ALTER TABLE candidates ADD COLUMN IF NOT EXISTS preferred_job_titles TEXT NOT NULL DEFAULT ''",
            "ALTER TABLE candidates ADD COLUMN IF NOT EXISTS preferred_locations TEXT NOT NULL DEFAULT ''",
            "ALTER TABLE candidates ADD COLUMN IF NOT EXISTS preferred_industries TEXT NOT NULL DEFAULT ''",
            "ALTER TABLE candidates ADD COLUMN IF NOT EXISTS preferred_sub_industries TEXT NOT NULL DEFAULT ''",
            "ALTER TABLE candidates ADD COLUMN IF NOT EXISTS education_level VARCHAR(50) NOT NULL DEFAULT ''",
            "ALTER TABLE candidates ADD COLUMN IF NOT EXISTS degree VARCHAR(200) NOT NULL DEFAULT ''",
            "ALTER TABLE candidates ADD COLUMN IF NOT EXISTS field_of_study VARCHAR(200) NOT NULL DEFAULT ''",
            "ALTER TABLE candidates ADD COLUMN IF NOT EXISTS university VARCHAR(255) NOT NULL DEFAULT ''",
            "ALTER TABLE candidates ADD COLUMN IF NOT EXISTS passing_year VARCHAR(10) NOT NULL DEFAULT ''",
            "ALTER TABLE candidates ADD COLUMN IF NOT EXISTS currently_attending BOOLEAN NOT NULL DEFAULT FALSE",
            "ALTER TABLE candidates ADD COLUMN IF NOT EXISTS skills TEXT NOT NULL DEFAULT ''",
            "ALTER TABLE candidates ADD COLUMN IF NOT EXISTS resume_url VARCHAR(500) NOT NULL DEFAULT ''",
            "ALTER TABLE candidates ADD COLUMN IF NOT EXISTS current_location VARCHAR(255) NOT NULL DEFAULT ''",
            "ALTER TABLE candidates ADD COLUMN IF NOT EXISTS date_of_birth VARCHAR(20) NOT NULL DEFAULT ''",
            "ALTER TABLE candidates ADD COLUMN IF NOT EXISTS current_ctc VARCHAR(100) NOT NULL DEFAULT ''",
            "ALTER TABLE candidates ADD COLUMN IF NOT EXISTS total_experience VARCHAR(50) NOT NULL DEFAULT ''",
            "ALTER TABLE candidates ADD COLUMN IF NOT EXISTS current_company VARCHAR(255) NOT NULL DEFAULT ''",
            "ALTER TABLE candidates ADD COLUMN IF NOT EXISTS current_designation VARCHAR(255) NOT NULL DEFAULT ''",
            "ALTER TABLE candidates ADD COLUMN IF NOT EXISTS registration_step INTEGER NOT NULL DEFAULT 1",
            "ALTER TABLE candidates ADD COLUMN IF NOT EXISTS is_registered BOOLEAN NOT NULL DEFAULT FALSE",
            # Extended profile section columns
            "ALTER TABLE candidates ADD COLUMN IF NOT EXISTS profile_summary TEXT NOT NULL DEFAULT ''",
            "ALTER TABLE candidates ADD COLUMN IF NOT EXISTS work_experiences TEXT NOT NULL DEFAULT '[]'",
            "ALTER TABLE candidates ADD COLUMN IF NOT EXISTS educations TEXT NOT NULL DEFAULT '[]'",
            "ALTER TABLE candidates ADD COLUMN IF NOT EXISTS certificates TEXT NOT NULL DEFAULT '[]'",
            "ALTER TABLE candidates ADD COLUMN IF NOT EXISTS references_data TEXT NOT NULL DEFAULT '[]'",
            "ALTER TABLE candidates ADD COLUMN IF NOT EXISTS achievements_data TEXT NOT NULL DEFAULT '[]'",
            "ALTER TABLE candidates ADD COLUMN IF NOT EXISTS has_passport BOOLEAN NOT NULL DEFAULT FALSE",
            "ALTER TABLE candidates ADD COLUMN IF NOT EXISTS willing_to_travel VARCHAR(50) NOT NULL DEFAULT ''",
            "ALTER TABLE candidates ADD COLUMN IF NOT EXISTS social_links TEXT NOT NULL DEFAULT '{}'",
            # Credit / billing columns for employers
            "ALTER TABLE employers ADD COLUMN IF NOT EXISTS credits INTEGER NOT NULL DEFAULT 0",
            "ALTER TABLE employers ADD COLUMN IF NOT EXISTS plan_name VARCHAR(50) NOT NULL DEFAULT 'Free'",
            "ALTER TABLE employers ADD COLUMN IF NOT EXISTS free_jobs_posted INTEGER NOT NULL DEFAULT 0",
            # Make interview foreign keys nullable (resume-DB interviews have no application/job)
            "ALTER TABLE interviews ALTER COLUMN job_application_id DROP NOT NULL",
            "ALTER TABLE interviews ALTER COLUMN job_id DROP NOT NULL",
            "ALTER TABLE interviews ADD COLUMN IF NOT EXISTS source VARCHAR(20) NOT NULL DEFAULT 'application'",
        ]:
            await conn.execute(text(stmt))

    async with async_session() as session:
        from sqlalchemy import select

        hp = hash_password("Demo@1234")
        hp_str = hp.decode("utf-8") if isinstance(hp, bytes) else hp

        # Seed employers — each added only if its email doesn't already exist
        _DEMO_EMPLOYERS = [
            dict(name="Demo Employer", email="employer@demo.com", company="Demo Industries Pvt Ltd",
                 company_website="https://demoindustries.com", industry="Engineering",
                 company_size="201-500 employees", role="HR Manager", phone="9999999998",
                 location="Ahmedabad, Gujarat", company_type="Medium Scale Industry",
                 year_founded="2010",
                 about_company="Demo Industries Pvt Ltd is a leading engineering and manufacturing company specialising in precision components, industrial machinery and automation solutions."),
            dict(name="PlastiCraft HR", email="plasticraft@demo.com", company="PlastiCraft Industries Pvt Ltd",
                 company_website="https://plasticraft.in", industry="Plastic",
                 company_size="51-200 employees", role="HR Executive", phone="9888888801",
                 location="Surat, Gujarat", company_type="Small Scale Industry", year_founded="2015",
                 about_company="PlastiCraft specialises in injection moulding, blow moulding and custom plastic components for automotive and consumer goods industries."),
            dict(name="Sunrise HR", email="sunrise@demo.com", company="Sunrise Food Products Pvt Ltd",
                 company_website="https://sunrisefood.in", industry="Food Processing",
                 company_size="51-200 employees", role="HR Manager", phone="9888888802",
                 location="Rajkot, Gujarat", company_type="Medium Scale Industry", year_founded="2008",
                 about_company="Sunrise Food Products is a FSSAI-certified manufacturer of packaged food and beverage products distributed across Western India."),
            dict(name="PharmaCure HR", email="pharmacure@demo.com", company="PharmaCure Labs Ltd",
                 company_website="https://pharmacure.in", industry="Pharmaceutical",
                 company_size="201-500 employees", role="HR Head", phone="9888888803",
                 location="Ahmedabad, Gujarat", company_type="Medium Scale Industry", year_founded="2005",
                 about_company="PharmaCure Labs is a WHO-GMP certified pharmaceutical manufacturer producing APIs and formulations for domestic and international markets."),
            dict(name="AutoParts HR", email="autoparts@demo.com", company="AutoParts Manufacturing Ltd",
                 company_website="https://autopartsmfg.in", industry="Automobile",
                 company_size="201-500 employees", role="HR Manager", phone="9888888804",
                 location="Pune, Maharashtra", company_type="Large Scale Industry", year_founded="2001",
                 about_company="AutoParts Manufacturing is a Tier-1 supplier of precision sheet metal components and welded assemblies for leading automobile OEMs across India."),
        ]
        for emp_data in _DEMO_EMPLOYERS:
            exists = await session.scalar(select(Employer.id).where(Employer.email == emp_data["email"]))
            if not exists:
                session.add(Employer(hashed_password=hp_str, **emp_data))

        if not await session.scalar(select(func.count()).select_from(Candidate)):
            session.add(Candidate(name="Demo Candidate", phone="9999999999"))

        await session.commit()

        # Seed jobs once (skipped if any jobs already exist)
        if not await session.scalar(select(func.count()).select_from(Job)):
            employer_jobs = {
                "employer@demo.com": _SEED_JOBS,
                "plasticraft@demo.com": _PLASTIC_JOBS,
                "sunrise@demo.com": _FOOD_JOBS,
                "pharmacure@demo.com": _PHARMA_JOBS,
                "autoparts@demo.com": _AUTO_JOBS,
            }
            for emp_email, jobs_list in employer_jobs.items():
                emp_id = await session.scalar(select(Employer.id).where(Employer.email == emp_email))
                if emp_id:
                    for d in jobs_list:
                        session.add(Job(employer_id=emp_id, **d))
            await session.commit()

        # Seed 100 fully-profiled registered candidates (skip if already seeded)
        registered_count = await session.scalar(
            select(func.count()).select_from(Candidate).where(Candidate.is_registered == True)
        )
        if not registered_count or registered_count < 10:
            existing_phones = set(
                row[0] for row in (await session.execute(select(Candidate.phone))).all()
            )
            for cand_data in _SEED_CANDIDATES:
                if cand_data["phone"] not in existing_phones:
                    session.add(Candidate(**cand_data))
            await session.commit()
