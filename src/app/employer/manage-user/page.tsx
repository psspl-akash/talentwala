"use client";

import { useEffect, useState, useRef, useCallback } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Search, Plus, MoreVertical, Pencil, Trash2, UserCircle2, Shield } from "lucide-react";
import { cn } from "@/lib/utils";

const API_BASE = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8000";

interface User {
  id: number;
  name: string;
  email: string;
  phone: string;
  role: string;
  is_account_owner: boolean;
  permissions: string[];
  created_at: string;
}

// ─── Row action menu ────────────────────────────────────────────────────────

function UserActionMenu({
  userId,
  onDelete,
}: {
  userId: number;
  onDelete: (id: number) => void;
}) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const router = useRouter();

  useEffect(() => {
    if (!open) return;
    function outside(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    }
    document.addEventListener("mousedown", outside);
    return () => document.removeEventListener("mousedown", outside);
  }, [open]);

  return (
    <div ref={ref} className="relative">
      <button
        onClick={(e) => { e.stopPropagation(); setOpen((p) => !p); }}
        className="w-8 h-8 flex items-center justify-center rounded-full border border-[#e5e7eb] hover:bg-[#f3f4f6] transition-colors cursor-pointer"
      >
        <MoreVertical className="w-4 h-4 text-[#666]" />
      </button>
      {open && (
        <div className="absolute right-0 top-full mt-1 w-40 bg-white rounded-xl border border-[#e5e7eb] shadow-xl py-1 z-50">
          <button
            onClick={() => { setOpen(false); router.push(`/employer/edit-user/${userId}`); }}
            className="w-full flex items-center gap-2.5 px-4 py-2.5 text-[13px] text-[#444] hover:bg-[#f9fafb] transition-colors cursor-pointer"
          >
            <Pencil className="w-4 h-4 text-[#888]" /> Edit
          </button>
          <div className="my-1 border-t border-[#f0f0f0]" />
          <button
            onClick={() => { setOpen(false); onDelete(userId); }}
            className="w-full flex items-center gap-2.5 px-4 py-2.5 text-[13px] text-[#dc2626] hover:bg-red-50 transition-colors cursor-pointer"
          >
            <Trash2 className="w-4 h-4" /> Delete
          </button>
        </div>
      )}
    </div>
  );
}

// ─── Page ───────────────────────────────────────────────────────────────────

export default function ManageUsersPage() {
  const router = useRouter();
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState("");
  const [deleting, setDeleting] = useState<number | null>(null);

  // Permission guard: sub-users need access_users permission
  useEffect(() => {
    const isSubUser = localStorage.getItem("tw_is_sub_user") === "true";
    const perms = localStorage.getItem("tw_user_permissions")?.split(",") ?? [];
    if (isSubUser && !perms.includes("access_users")) {
      router.replace("/employer/dashboard");
    }
  }, [router]);

  const fetchUsers = useCallback(async () => {
    const token = localStorage.getItem("tw_token");
    if (!token) { router.replace("/login"); return; }
    try {
      const res = await fetch(`${API_BASE}/api/employer/users`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.ok) setUsers(await res.json());
    } catch { /* backend offline */ }
    finally { setLoading(false); }
  }, [router]);

  useEffect(() => { fetchUsers(); }, [fetchUsers]);

  async function handleDelete(userId: number) {
    if (!confirm("Delete this user? This cannot be undone.")) return;
    const token = localStorage.getItem("tw_token");
    if (!token) return;
    setDeleting(userId);
    try {
      const res = await fetch(`${API_BASE}/api/employer/users/${userId}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.ok || res.status === 204) {
        setUsers((prev) => prev.filter((u) => u.id !== userId));
      }
    } catch { /* ignore */ }
    finally { setDeleting(null); }
  }

  const filtered = query.trim()
    ? users.filter((u) =>
        u.name.toLowerCase().includes(query.toLowerCase()) ||
        u.email.toLowerCase().includes(query.toLowerCase())
      )
    : users;

  return (
    <div className="max-w-[900px]">
      {/* Header */}
      <div className="flex items-start justify-between mb-5">
        <div>
          <h1 className="text-[22px] font-bold text-[#1a1a1a]">Manage Users</h1>
          <p className="text-[13px] text-[#888] mt-1">
            You can add users to your account and manage your existing users below.
          </p>
        </div>
        <Link
          href="/employer/create-user"
          className="flex items-center gap-2 bg-[#eb212d] text-white text-[13px] font-semibold px-4 py-2.5 rounded-lg hover:bg-[#c91a25] transition-colors shrink-0"
        >
          <Plus className="w-4 h-4" /> Add User
        </Link>
      </div>

      {/* Card */}
      <div className="bg-white rounded-xl shadow-sm border border-[#f0f0f0]">
        {/* Search */}
        <div className="p-4 border-b border-[#f5f5f5]">
          <div className="relative max-w-sm">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#bbb]" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search by name or email"
              className="w-full pl-9 pr-3 py-2 text-[13px] border border-[#e5e7eb] rounded-lg outline-none focus:border-[#263291] bg-white placeholder:text-[#bbb] transition-colors"
            />
          </div>
        </div>

        {/* Table header */}
        <div className="grid grid-cols-[1fr_auto] px-5 py-2.5 bg-[#f9fafb] border-b border-[#f0f0f0]">
          <span className="text-[12px] font-semibold text-[#888] uppercase tracking-wide">
            {loading ? "…" : `${filtered.length} User${filtered.length !== 1 ? "s" : ""}`}
          </span>
          <span className="text-[12px] font-semibold text-[#888] uppercase tracking-wide">
            Manage User
          </span>
        </div>

        {/* Rows */}
        {loading ? (
          <div className="px-5 py-10 text-center text-[13px] text-[#999]">Loading users…</div>
        ) : filtered.length === 0 ? (
          <div className="px-5 py-10 text-center text-[13px] text-[#999]">No users found.</div>
        ) : (
          filtered.map((user, idx) => (
            <div
              key={user.id}
              className={cn(
                "grid grid-cols-[1fr_auto] items-center px-5 py-4",
                idx < filtered.length - 1 ? "border-b border-[#f5f5f5]" : "rounded-b-xl",
                deleting === user.id && "opacity-50"
              )}
            >
              {/* User info */}
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-[#e9ecf5] flex items-center justify-center shrink-0">
                  <UserCircle2 className="w-6 h-6 text-[#263291]" />
                </div>
                <div>
                  <p className="text-[14px] font-semibold text-[#1a1a1a]">{user.name}</p>
                  <div className="flex items-center gap-2 mt-0.5 flex-wrap">
                    {user.is_account_owner ? (
                      <span className="flex items-center gap-1 text-[12px] text-[#263291] font-medium">
                        <Shield className="w-3 h-3" /> Account Owner Admin
                      </span>
                    ) : (
                      <span className="text-[12px] text-[#666]">{user.role || "User"}</span>
                    )}
                    {user.email && (
                      <span className="text-[12px] text-[#aaa]">· {user.email}</span>
                    )}
                  </div>
                </div>
              </div>

              {/* Actions — no menu for account owner */}
              {user.is_account_owner ? (
                <div className="w-8" />
              ) : (
                <UserActionMenu userId={user.id} onDelete={handleDelete} />
              )}
            </div>
          ))
        )}
      </div>
    </div>
  );
}
