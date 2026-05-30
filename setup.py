#!/usr/bin/env python3
"""
╔══════════════════════════════════════════════════════════════╗
║         Talentwale.com  ─  Full Project Setup Script        ║
║                                                              ║
║  Run on any machine:                                         ║
║    python setup.py          (Windows / Mac / Linux)          ║
║    ./setup.sh               (Mac / Linux)                    ║
║    setup.bat                (Windows double-click)           ║
╚══════════════════════════════════════════════════════════════╝
"""

import getpass
import json
import os
import platform
import secrets
import shutil
import subprocess
import sys
import time
from pathlib import Path
from typing import Optional

# ── Paths ─────────────────────────────────────────────────────────────────────
ROOT     = Path(__file__).parent.resolve()
BACKEND  = ROOT / "backend"
IS_WIN   = platform.system() == "Windows"
VENV     = BACKEND / ".venv"
VENV_PY  = VENV / ("Scripts" if IS_WIN else "bin") / ("python.exe" if IS_WIN else "python")
VENV_PIP = VENV / ("Scripts" if IS_WIN else "bin") / ("pip.exe" if IS_WIN else "pip")

# ── Colours ───────────────────────────────────────────────────────────────────
if IS_WIN:
    os.system("color")   # enable ANSI on Windows terminals

B  = "\033[1m"
CY = "\033[1;36m"
GR = "\033[0;32m"
YE = "\033[0;33m"
RE = "\033[0;31m"
DI = "\033[2m"
RS = "\033[0m"

def p(col: str, text: str) -> str:
    return f"{col}{text}{RS}"

def header(title: str):
    bar = "═" * 62
    print(f"\n{p(CY, bar)}\n{p(CY, '  ' + title)}\n{p(CY, bar)}")

def ok(msg: str):   print(p(GR, f"  ✓  {msg}"))
def warn(msg: str): print(p(YE, f"  ⚠  {msg}"))
def fail(msg: str): print(p(RE, f"  ✗  {msg}"))
def info(msg: str): print(f"     {msg}")
def blank():        print()

# ── Input helpers ─────────────────────────────────────────────────────────────

def ask(prompt: str, default: str = "", secret: bool = False, required: bool = False) -> str:
    hint = f" [{default}]" if default else ""
    display = f"  {prompt}{hint}: "
    while True:
        try:
            val = getpass.getpass(display) if secret else input(display)
        except (EOFError, KeyboardInterrupt):
            blank()
            sys.exit(0)
        val = val.strip()
        if val:
            return val
        if default:
            return default
        if not required:
            return ""
        fail("This field is required.")

def confirm(prompt: str, default: bool = True) -> bool:
    hint = "[Y/n]" if default else "[y/N]"
    val = ask(f"{prompt} {hint}", default="y" if default else "n").lower()
    return val in ("y", "yes", "1", "true")

# ── Shell helpers ──────────────────────────────────────────────────────────────

def run(cmd: list, cwd: Optional[Path] = None, capture: bool = False, env: Optional[dict] = None):
    return subprocess.run(
        cmd,
        cwd=str(cwd) if cwd else None,
        capture_output=capture,
        text=True,
        env=env,
    )

def cmd_exists(name: str) -> bool:
    return shutil.which(name) is not None

def version_of(cmd: str, flag: str = "--version") -> Optional[str]:
    try:
        r = subprocess.run([cmd, flag], capture_output=True, text=True)
        out = (r.stdout + r.stderr).strip()
        return out.split("\n")[0] if out else None
    except FileNotFoundError:
        return None

# ── Step 1: Prerequisites ─────────────────────────────────────────────────────

def check_prerequisites() -> dict:
    header("STEP 1 / 5  ─  Checking Prerequisites")
    issues = []
    results = {}

    # Python
    py_ver = sys.version_info
    if py_ver >= (3, 11):
        ok(f"Python {py_ver.major}.{py_ver.minor}.{py_ver.micro}")
        results["python"] = True
    else:
        fail(f"Python 3.11+ required (found {py_ver.major}.{py_ver.minor})")
        issues.append("Upgrade Python to 3.11+: https://python.org/downloads")

    # pip
    if cmd_exists("pip") or cmd_exists("pip3"):
        ok("pip found")
        results["pip"] = True
    else:
        fail("pip not found")
        issues.append("Install pip: https://pip.pypa.io/en/stable/installation/")

    # Node.js
    node_ver = version_of("node")
    if node_ver:
        ok(f"Node.js  ─  {node_ver}")
        results["node"] = True
    else:
        fail("Node.js not found")
        issues.append("Install Node.js 20+: https://nodejs.org/en/download")

    # npm
    npm_ver = version_of("npm")
    if npm_ver:
        ok(f"npm  ─  {npm_ver}")
        results["npm"] = True
    else:
        fail("npm not found  (usually bundled with Node.js)")
        issues.append("Reinstall Node.js to get npm: https://nodejs.org")

    # PostgreSQL
    psql_ver = version_of("psql")
    if psql_ver:
        ok(f"PostgreSQL  ─  {psql_ver}")
        results["psql"] = True
    else:
        warn("psql not found in PATH")
        info("PostgreSQL must be installed and psql must be accessible from terminal.")
        info("Download: https://www.postgresql.org/download/")
        issues.append("Install PostgreSQL 14+ and add psql to PATH")

    if issues:
        blank()
        fail("Please fix the following before continuing:")
        for i, issue in enumerate(issues, 1):
            print(f"  {i}. {issue}")
        blank()
        sys.exit(1)

    return results

# ── Step 2: Collect credentials ───────────────────────────────────────────────

def collect_credentials() -> dict:
    header("STEP 2 / 5  ─  Project Configuration")
    print(p(DI, "  Press ENTER to accept defaults shown in [brackets].\n"))

    creds: dict = {}

    # ── Database ──────────────────────────────────────────────────────────────
    print(p(B, "  ┌─ PostgreSQL Database ───────────────────────────────────"))
    creds["db_host"]     = ask("Host",              default="localhost")
    creds["db_port"]     = ask("Port",              default="5432")
    creds["db_user"]     = ask("Username",          default="postgres")
    creds["db_password"] = ask("Password",          secret=True, required=True)
    creds["db_name"]     = ask("Database name",     default="talentwale")
    print(p(B, "  └─────────────────────────────────────────────────────────"))
    blank()

    # ── App ───────────────────────────────────────────────────────────────────
    print(p(B, "  ┌─ Application Settings ──────────────────────────────────"))
    auto_jwt = secrets.token_hex(32)
    jwt = ask("JWT Secret key (auto-generate = blank)", default="")
    creds["jwt_secret"]  = jwt if jwt else auto_jwt
    if not jwt:
        ok(f"Auto-generated JWT secret: {creds['jwt_secret'][:16]}…")
    creds["backend_port"]  = ask("Backend port",  default="8000")
    creds["frontend_port"] = ask("Frontend port", default="3000")
    print(p(B, "  └─────────────────────────────────────────────────────────"))
    blank()

    # ── Optional: Anthropic ───────────────────────────────────────────────────
    print(p(B, "  ┌─ Anthropic Claude API  (optional — enables AI features) ─"))
    info("Get your key at: https://console.anthropic.com/")
    creds["anthropic_key"] = ask("ANTHROPIC_API_KEY  (blank to skip)", default="")
    if creds["anthropic_key"]:
        ok("Anthropic API key saved")
    else:
        warn("Skipped — AI Job Description Generator will be disabled")
    print(p(B, "  └─────────────────────────────────────────────────────────"))
    blank()

    # ── Optional: Razorpay ────────────────────────────────────────────────────
    print(p(B, "  ┌─ Razorpay  (optional — enables payment/credits) ────────"))
    info("Get your keys at: https://dashboard.razorpay.com/app/keys")
    creds["razorpay_key_id"]     = ask("RAZORPAY_KEY_ID     (blank to skip)", default="")
    creds["razorpay_key_secret"] = ask("RAZORPAY_KEY_SECRET (blank to skip)", default="")
    if creds["razorpay_key_id"]:
        ok("Razorpay keys saved")
    else:
        warn("Skipped — Pricing Plans payment will be disabled")
    print(p(B, "  └─────────────────────────────────────────────────────────"))
    blank()

    # Derived values
    creds["db_url"] = (
        f"postgresql+asyncpg://{creds['db_user']}:{creds['db_password']}"
        f"@{creds['db_host']}:{creds['db_port']}/{creds['db_name']}"
    )
    creds["frontend_origin"] = f"http://localhost:{creds['frontend_port']}"
    creds["api_url"]         = f"http://localhost:{creds['backend_port']}"

    # Preview
    header("  Configuration Summary")
    rows = [
        ("Database",       f"{creds['db_user']}@{creds['db_host']}:{creds['db_port']}/{creds['db_name']}"),
        ("Backend URL",    creds["api_url"]),
        ("Frontend URL",   creds["frontend_origin"]),
        ("JWT Secret",     creds["jwt_secret"][:16] + "…"),
        ("Anthropic AI",   "✓ configured" if creds["anthropic_key"] else "✗ skipped"),
        ("Razorpay",       "✓ configured" if creds["razorpay_key_id"] else "✗ skipped"),
    ]
    for label, value in rows:
        print(f"  {p(CY, label + ':'):<30} {value}")
    blank()

    if not confirm("Proceed with this configuration?", default=True):
        info("Aborted. Run setup.py again to reconfigure.")
        sys.exit(0)

    return creds

# ── Step 3: Database ──────────────────────────────────────────────────────────

def setup_database(creds: dict):
    header("STEP 3 / 5  ─  Database Setup")

    db_name = creds["db_name"]
    host    = creds["db_host"]
    port    = creds["db_port"]
    user    = creds["db_user"]
    pwd     = creds["db_password"]

    env = os.environ.copy()
    env["PGPASSWORD"] = pwd

    # Check connection
    info("Testing PostgreSQL connection…")
    r = run(
        ["psql", "-h", host, "-p", port, "-U", user, "-c", "SELECT 1;", "postgres"],
        capture=True, env=env,
    )
    if r.returncode != 0:
        fail(f"Cannot connect to PostgreSQL: {r.stderr.strip()}")
        info("Check that PostgreSQL is running and your credentials are correct.")
        sys.exit(1)
    ok("Connected to PostgreSQL")

    # Check if DB exists
    r = run(
        ["psql", "-h", host, "-p", port, "-U", user,
         "-tc", f"SELECT 1 FROM pg_database WHERE datname='{db_name}';", "postgres"],
        capture=True, env=env,
    )
    exists = "1" in (r.stdout or "")

    if exists:
        warn(f"Database '{db_name}' already exists — skipping creation")
    else:
        info(f"Creating database '{db_name}'…")
        r = run(
            ["psql", "-h", host, "-p", port, "-U", user,
             "-c", f'CREATE DATABASE "{db_name}";', "postgres"],
            capture=True, env=env,
        )
        if r.returncode != 0:
            fail(f"Failed to create database: {r.stderr.strip()}")
            sys.exit(1)
        ok(f"Database '{db_name}' created successfully")

    # Tables are created by init_db() at backend startup — no manual migration needed
    info("Tables will be created automatically on first backend start (init_db).")

# ── Step 4: Backend ───────────────────────────────────────────────────────────

def setup_backend(creds: dict):
    header("STEP 4 / 5  ─  Backend Setup")

    # Write .env
    env_path = BACKEND / ".env"
    env_content = f"""# Talentwale Backend — auto-generated by setup.py
# Edit this file to change settings

DATABASE_URL={creds['db_url']}
SECRET_KEY={creds['jwt_secret']}
ALGORITHM=HS256
ACCESS_TOKEN_EXPIRE_MINUTES=1440
FRONTEND_ORIGIN={creds['frontend_origin']}
RAZORPAY_KEY_ID={creds['razorpay_key_id']}
RAZORPAY_KEY_SECRET={creds['razorpay_key_secret']}
ANTHROPIC_API_KEY={creds['anthropic_key']}
"""
    env_path.write_text(env_content, encoding="utf-8")
    ok(f"Created backend/.env")

    # Create virtual environment
    if VENV.exists():
        warn(f"Virtual environment already exists at backend/.venv — reusing")
    else:
        info("Creating Python virtual environment…")
        r = run([sys.executable, "-m", "venv", str(VENV)])
        if r.returncode != 0:
            fail("Failed to create virtual environment")
            sys.exit(1)
        ok("Virtual environment created at backend/.venv")

    # Upgrade pip inside venv
    info("Upgrading pip in virtual environment…")
    run([str(VENV_PIP), "install", "--upgrade", "pip", "--quiet"])

    # Install requirements
    req_file = BACKEND / "requirements.txt"
    if not req_file.exists():
        fail("backend/requirements.txt not found")
        sys.exit(1)

    info("Installing Python dependencies (this may take a minute)…")
    r = run(
        [str(VENV_PIP), "install", "-r", str(req_file)],
        cwd=BACKEND,
    )
    if r.returncode != 0:
        fail("pip install failed — check output above for errors")
        sys.exit(1)
    ok(f"Python dependencies installed")

    # Quick import check
    info("Verifying backend imports…")
    check = run(
        [str(VENV_PY), "-c",
         "from config import settings; from database import Base; print('OK')"],
        cwd=BACKEND, capture=True,
    )
    if "OK" in (check.stdout or ""):
        ok("Backend imports verified")
    else:
        warn(f"Import check warning: {check.stderr.strip()[:120]}")

# ── Step 5: Frontend ──────────────────────────────────────────────────────────

def setup_frontend(creds: dict):
    header("STEP 5 / 5  ─  Frontend Setup")

    # Write .env.local
    env_path = ROOT / ".env.local"
    env_content = f"""# Talentwale Frontend — auto-generated by setup.py
NEXT_PUBLIC_API_URL={creds['api_url']}
"""
    env_path.write_text(env_content, encoding="utf-8")
    ok("Created .env.local")

    # Check if node_modules exists
    nm = ROOT / "node_modules"
    if nm.exists() and (nm / ".package-lock.json").exists():
        warn("node_modules already exists — running npm install to sync…")
    else:
        info("Installing Node.js dependencies (this may take a few minutes)…")

    r = run(["npm", "install", "--legacy-peer-deps"], cwd=ROOT)
    if r.returncode != 0:
        fail("npm install failed — check output above for errors")
        sys.exit(1)
    ok("Node.js dependencies installed")

    # TypeScript check
    info("Running TypeScript check…")
    r = run(["npm", "run", "typecheck", "--silent"], cwd=ROOT, capture=True)
    if r.returncode == 0:
        ok("TypeScript check passed")
    else:
        warn("TypeScript check found issues (non-fatal):")
        for line in (r.stdout + r.stderr).strip().split("\n")[:5]:
            info(f"  {line}")

# ── Final summary ─────────────────────────────────────────────────────────────

def print_summary(creds: dict):
    bar = "═" * 62
    print(f"\n{p(GR, bar)}")
    print(p(GR, "  ✅  SETUP COMPLETE!"))
    print(p(GR, bar))
    blank()

    print(p(B, "  To start the project, open TWO terminals:\n"))

    venv_activate = (
        r"  backend\.venv\Scripts\activate" if IS_WIN
        else "  source backend/.venv/bin/activate"
    )

    print(p(CY, "  ── Terminal 1: Backend ──────────────────────────────────"))
    print(f"  cd {ROOT}")
    if not IS_WIN:
        print(venv_activate)
    print(f"  cd backend")
    if IS_WIN:
        print(r"  .venv\Scripts\activate")
    print(f"  uvicorn main:app --reload --port {creds['backend_port']}")
    blank()

    print(p(CY, "  ── Terminal 2: Frontend ─────────────────────────────────"))
    print(f"  cd {ROOT}")
    print(f"  npm run dev")
    blank()

    print(p(CY, "  ── Open in browser ──────────────────────────────────────"))
    print(f"  Frontend:    {creds['frontend_origin']}")
    print(f"  Backend API: {creds['api_url']}/docs")
    blank()

    print(p(CY, "  ── Demo credentials ─────────────────────────────────────"))
    print(f"  Employer:  employer@demo.com  /  Demo@1234")
    print(f"  Candidate: phone 9800000001  (seed data, quick-login)")
    blank()

    if not creds["anthropic_key"]:
        print(p(YE, "  ── Enable AI features later ─────────────────────────────"))
        print("  Add to backend/.env:")
        print("    ANTHROPIC_API_KEY=sk-ant-...")
        print("  Restart the backend — no other changes needed.")
        blank()

    if not creds["razorpay_key_id"]:
        print(p(YE, "  ── Enable Payments later ────────────────────────────────"))
        print("  Add to backend/.env:")
        print("    RAZORPAY_KEY_ID=rzp_test_...")
        print("    RAZORPAY_KEY_SECRET=...")
        print("  Restart the backend — no other changes needed.")
        blank()

    print(p(GR, "  Happy hiring! 🚀"))
    print(p(GR, bar))
    blank()

# ── Helpers: spinner ──────────────────────────────────────────────────────────

def save_setup_log(creds: dict):
    """Save a non-sensitive setup summary for debugging."""
    log = {
        "db_host":      creds["db_host"],
        "db_port":      creds["db_port"],
        "db_user":      creds["db_user"],
        "db_name":      creds["db_name"],
        "backend_port": creds["backend_port"],
        "frontend_port":creds["frontend_port"],
        "anthropic_ai": bool(creds["anthropic_key"]),
        "razorpay":     bool(creds["razorpay_key_id"]),
    }
    log_path = ROOT / ".setup-info.json"
    log_path.write_text(json.dumps(log, indent=2), encoding="utf-8")

# ── Entry point ───────────────────────────────────────────────────────────────

def main():
    blank()
    print(p(CY, "╔══════════════════════════════════════════════════════════════╗"))
    print(p(CY, "║         Talentwale.com  ─  Project Setup Script              ║"))
    print(p(CY, "║                                                              ║"))
    print(p(CY, "║  This script will:                                           ║"))
    print(p(CY, "║    ① Check prerequisites  (Python / Node / PostgreSQL)       ║"))
    print(p(CY, "║    ② Collect credentials  (database, API keys)               ║"))
    print(p(CY, "║    ③ Create the database                                     ║"))
    print(p(CY, "║    ④ Set up the backend   (.env, venv, pip install)          ║"))
    print(p(CY, "║    ⑤ Set up the frontend  (.env.local, npm install)          ║"))
    print(p(CY, "╚══════════════════════════════════════════════════════════════╝"))
    blank()

    try:
        check_prerequisites()
        creds = collect_credentials()
        setup_database(creds)
        setup_backend(creds)
        setup_frontend(creds)
        save_setup_log(creds)
        print_summary(creds)
    except KeyboardInterrupt:
        blank()
        warn("Setup cancelled by user.")
        sys.exit(0)


if __name__ == "__main__":
    main()
