# Talentwala

Talentwala is a modern, full-stack job portal platform designed to seamlessly connect talented candidates with top employers.

## 🚀 Tech Stack

- **Frontend**: Next.js 16 (App Router), React 19, TypeScript, Tailwind CSS v4, shadcn/ui
- **Backend**: FastAPI (Python 3.11+), PostgreSQL, SQLAlchemy
- **Integrations**: Razorpay (Payments), Anthropic Claude (AI Features)

## 📋 Prerequisites

- **Node.js** 24+
- **Python** 3.11+
- **PostgreSQL** 14+ (Ensure `psql` is in your PATH)

## 🛠️ Quick Setup (Recommended)

We provide automated setup scripts that handle database creation, dependency installation, and environment configuration for you.

### Windows
Simply double-click the `setup.bat` file in the project root.

### Mac / Linux
Open your terminal and run:
```bash
./setup.sh
```

**The setup script will automatically:**
1. Verify prerequisites (Python, Node, PostgreSQL).
2. Prompt for database credentials and optional API keys (Razorpay, Anthropic).
3. Create the necessary PostgreSQL database.
4. Set up the Python backend (creates virtual environment, installs requirements, generates `.env`).
5. Set up the Next.js frontend (installs npm dependencies, generates `.env.local`).

## 💻 Manual Startup

If you have already run the setup script and just want to start the development servers:

**1. Start the Backend:**
Open a terminal and run:
```bash
cd backend
# Windows:
.venv\Scripts\activate
# Mac/Linux:
source .venv/bin/activate

uvicorn main:app --reload --port 8000
```

**2. Start the Frontend:**
Open a second terminal and run:
```bash
npm run dev
```

- **Frontend Application**: [http://localhost:3000](http://localhost:3000)
- **Backend API Docs**: [http://localhost:8000/docs](http://localhost:8000/docs)

## 🐳 Docker Setup

You can also run the project using Docker Compose:

```bash
# Production build
docker compose up app --build

# Development mode (runs frontend on port 3001 by default)
docker compose up dev --build
```

## ✨ Key Features

- **Candidate Portal**: Browse latest jobs, view detailed job descriptions, apply easily, and manage candidate profiles.
- **Employer Portal**: Post new job listings, manage applications, and review candidate profiles.
- **AI Job Description Generator**: Generate high-quality job descriptions instantly using Anthropic's Claude AI.
- **Pricing & Payments**: Integrated with Razorpay for employer subscriptions and credit purchases.

## 🔑 Demo Credentials

If you seeded the database or just want to test:
- **Employer**: `employer@demo.com` / `Demo@1234`
- **Candidate**: Phone `9800000001` (Quick-login)

## 📄 License
This project is licensed under the MIT License.
