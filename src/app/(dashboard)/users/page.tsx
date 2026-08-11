"use client";

import { useState } from "react";
import {
  Search,
  Users,
  Trash2,
  AlertTriangle,
  ChevronLeft,
  ChevronRight,
  Plus,
  UserPlus,
  X,
} from "lucide-react";
import {
  useGetUsersQuery,
  useCreateUserMutation,
  useUpdateUserRoleMutation,
  useUpdateUserStatusMutation,
  useDeleteUserMutation,
  CreateUserData,
} from "@/for-redux/api/userApi";

// Matches backend Prisma enums exactly (lowercase)
const ROLE_OPTIONS = [
  { value: "", label: "ALL ROLES" },
  { value: "admin", label: "ADMIN" },
  { value: "user", label: "USER" },
];

// Matches backend Prisma AccountStatus enum
const STATUS_OPTIONS = [
  { value: "active", label: "ACTIVE" },
  { value: "inactive", label: "INACTIVE" },
  { value: "suspended", label: "SUSPENDED" },
  { value: "pending_verification", label: "PENDING" },
];

const STATUS_STYLES: Record<string, string> = {
  active: "bg-green-100 text-green-800 border-green-400",
  inactive: "bg-gray-100 text-gray-700 border-gray-400",
  suspended: "bg-red-100 text-red-800 border-red-400",
  pending_verification: "bg-yellow-100 text-yellow-800 border-yellow-400",
};

const ROLE_STYLES: Record<string, string> = {
  admin: "bg-primary/10 text-primary border-primary",
  user: "bg-blue-100 text-blue-800 border-blue-400",
};

const defaultCreateForm: CreateUserData = {
  firstName: "",
  lastName: "",
  username: "",
  email: "",
  password: "",
  role: "admin",
  status: "active",
};

export default function UsersManagementPage() {
  const [search, setSearch] = useState("");
  const [query, setQuery] = useState("");
  const [role, setRole] = useState("");
  const [page, setPage] = useState(1);
  const limit = 10;
  const [deleteId, setDeleteId] = useState<string | null>(null);

  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [createForm, setCreateForm] = useState<CreateUserData>({ ...defaultCreateForm });

  const { data: response, isLoading, isError } = useGetUsersQuery({
    search: query || undefined,
    role: role || undefined,
    page,
    limit,
  });

  const [createUser, { isLoading: isCreating }] = useCreateUserMutation();
  const [updateUserRole] = useUpdateUserRoleMutation();
  const [updateUserStatus] = useUpdateUserStatusMutation();
  const [deleteUser, { isLoading: isDeleting }] = useDeleteUserMutation();

  // Backend returns: { success: true, data: { data: [...], total, page, limit } }
  const usersList = Array.isArray(response?.data?.data)
    ? response.data.data
    : Array.isArray(response?.data)
      ? response.data
      : Array.isArray(response)
        ? response
        : [];

  const total = response?.data?.total ?? usersList.length;
  const totalPages = Math.max(1, Math.ceil(total / limit));

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setPage(1);
    setQuery(search);
  };

  const handleRoleChange = async (userId: string, newRole: string) => {
    try {
      await updateUserRole({ id: userId, role: newRole }).unwrap();
    } catch (err: any) {
      alert(err?.data?.message || "Failed to update user role");
    }
  };

  const handleStatusChange = async (userId: string, newStatus: string) => {
    try {
      await updateUserStatus({ id: userId, status: newStatus }).unwrap();
    } catch (err: any) {
      alert(err?.data?.message || "Failed to update user status");
    }
  };

  const handleDeleteUser = async () => {
    if (!deleteId) return;
    try {
      await deleteUser(deleteId).unwrap();
      setDeleteId(null);
    } catch (err: any) {
      alert(err?.data?.message || "Failed to delete user");
    }
  };

  const handleCreateSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await createUser({
        ...createForm,
        username: createForm.username?.trim() || undefined,
      }).unwrap();
      setIsCreateOpen(false);
      setCreateForm({ ...defaultCreateForm });
    } catch (err: any) {
      console.error(err);
      alert(err?.data?.message || "Failed to create user account.");
    }
  };

  const getDisplayName = (u: any) => {
    if (u.displayName) return u.displayName;
    if (u.firstName || u.lastName) return `${u.firstName || ""} ${u.lastName || ""}`.trim();
    return u.username || u.email || "—";
  };

  return (
    <div className="space-y-6">
      {/* HEADER */}
      <div className="bg-[#FFFBEA] border-2 border-black p-4 rounded-lg shadow-[4px_4px_0_#000] flex flex-col md:flex-row items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-primary text-primary-foreground border-2 border-black rounded shadow-[2px_2px_0_#000]">
            <Users className="w-6 h-6 text-primary-foreground" />
          </div>
          <div>
            <h2 className="font-comic text-2xl md:text-3xl font-bold uppercase text-primary drop-shadow-[1px_1px_0_#000,_-1px_1px_0_#000,_1px_-1px_0_#000,_-1px_-1px_0_#000] leading-tight">
              USERS MANAGEMENT
            </h2>
            <p className="text-xs text-gray-600 font-sans mt-1">
              Manage accounts, roles, access statuses, and user permissions.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <div className="font-comic font-bold text-xs text-gray-600 border-2 border-black px-3 py-2 rounded bg-white shadow-[2px_2px_0_#000]">
            TOTAL: {total} USERS
          </div>

          <button
            onClick={() => {
              setCreateForm({ ...defaultCreateForm });
              setIsCreateOpen(true);
            }}
            className="flex items-center gap-2 px-4 py-2 bg-primary hover:bg-primary/90 text-primary-foreground border-2 border-black rounded shadow-[3px_3px_0_#000] font-comic font-bold text-xs uppercase transition-all"
          >
            <UserPlus className="w-4 h-4" />
            <span>+ CREATE ADMIN / USER</span>
          </button>
        </div>
      </div>

      {/* FILTERS */}
      <div className="bg-white border-2 border-black p-4 rounded-lg shadow-[4px_4px_0_#000] flex flex-col md:flex-row items-center justify-between gap-4">
        <form onSubmit={handleSearchSubmit} className="flex items-center gap-2 w-full md:w-auto flex-1">
          <div className="relative w-full max-w-sm">
            <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-gray-500">
              <Search className="w-4 h-4" />
            </span>
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by name, email, or username..."
              className="w-full pl-9 pr-3 py-2 border-2 border-black rounded text-sm bg-[#FFFBEA] text-black font-sans focus:outline-none"
            />
          </div>
          <button
            type="submit"
            className="px-4 py-2 bg-primary hover:bg-primary/90 text-primary-foreground font-comic font-bold text-xs border-2 border-black rounded shadow-[2px_2px_0_#000]"
          >
            SEARCH
          </button>
        </form>

        <select
          value={role}
          onChange={(e) => { setRole(e.target.value); setPage(1); }}
          className="w-full md:w-48 px-3 py-2 border-2 border-black rounded text-xs font-comic font-bold bg-[#FFFBEA] text-black focus:outline-none"
        >
          {ROLE_OPTIONS.map((opt) => (
            <option key={opt.value} value={opt.value}>{opt.label}</option>
          ))}
        </select>
      </div>

      {/* USERS TABLE */}
      <div className="bg-[#FFFBEA] border-2 border-black rounded-lg shadow-[4px_4px_0_#000] overflow-hidden">
        {isLoading ? (
          <div className="p-12 text-center font-comic font-bold text-lg">LOADING USERS...</div>
        ) : isError ? (
          <div className="p-12 text-center font-comic font-bold text-red-600">Failed to load users list.</div>
        ) : usersList.length === 0 ? (
          <div className="p-12 text-center font-comic font-bold text-gray-600">No user accounts found.</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm border-collapse">
              <thead>
                <tr className="bg-primary border-b-2 border-black font-comic font-bold text-primary-foreground text-xs uppercase">
                  <th className="p-3 border-r-2 border-black">USER / EMAIL</th>
                  <th className="p-3 border-r-2 border-black">USERNAME</th>
                  <th className="p-3 border-r-2 border-black">ROLE</th>
                  <th className="p-3 border-r-2 border-black">STATUS</th>
                  <th className="p-3 border-r-2 border-black">JOINED</th>
                  <th className="p-3 text-center">ACTIONS</th>
                </tr>
              </thead>
              <tbody className="divide-y-2 divide-black font-sans">
                {usersList.map((u: Record<string, any>) => (
                  <tr key={u.id} className="hover:bg-yellow-50 transition-colors">
                    {/* NAME + EMAIL */}
                    <td className="p-3 border-r-2 border-black">
                      <div className="flex items-center gap-2">
                        {u.avatarUrl ? (
                          <img
                            src={u.avatarUrl}
                            alt={getDisplayName(u)}
                            className="w-8 h-8 rounded-full border-2 border-black object-cover flex-shrink-0"
                          />
                        ) : (
                          <div className="w-8 h-8 rounded-full border-2 border-black bg-primary/20 flex items-center justify-center text-xs font-bold text-primary flex-shrink-0">
                            {(getDisplayName(u)[0] || "?").toUpperCase()}
                          </div>
                        )}
                        <div className="min-w-0">
                          <div className="font-bold text-black truncate">{getDisplayName(u)}</div>
                          <div className="text-xs text-gray-500 truncate">{u.email}</div>
                        </div>
                      </div>
                    </td>

                    {/* USERNAME */}
                    <td className="p-3 border-r-2 border-black text-xs text-gray-600">
                      {u.username || "—"}
                    </td>

                    {/* ROLE — dropdown to change */}
                    <td className="p-3 border-r-2 border-black">
                      <select
                        value={u.role || "user"}
                        onChange={(e) => handleRoleChange(u.id, e.target.value)}
                        className={`px-2 py-1 text-xs font-comic font-bold border rounded bg-white cursor-pointer ${ROLE_STYLES[u.role] || "border-gray-300 text-gray-700"}`}
                      >
                        <option value="user">USER</option>
                        <option value="admin">ADMIN</option>
                      </select>
                    </td>

                    {/* STATUS — dropdown to change */}
                    <td className="p-3 border-r-2 border-black">
                      <select
                        value={u.status || "active"}
                        onChange={(e) => handleStatusChange(u.id, e.target.value)}
                        className={`px-2 py-1 text-xs font-comic font-bold border rounded bg-white cursor-pointer ${STATUS_STYLES[u.status] || "border-gray-300"}`}
                      >
                        {STATUS_OPTIONS.map((opt) => (
                          <option key={opt.value} value={opt.value}>{opt.label}</option>
                        ))}
                      </select>
                    </td>

                    {/* JOINED DATE */}
                    <td className="p-3 border-r-2 border-black text-xs text-gray-600">
                      {u.createdAt ? new Date(u.createdAt).toLocaleDateString() : "—"}
                    </td>

                    {/* ACTIONS */}
                    <td className="p-3 text-center">
                      <button
                        onClick={() => setDeleteId(u.id)}
                        className="px-2.5 py-1 bg-primary hover:bg-primary/90 text-primary-foreground border-2 border-black rounded shadow-[1px_1px_0_#000] text-xs font-comic font-bold inline-flex items-center gap-1"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        <span>DELETE</span>
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* PAGINATION */}
        {!isLoading && !isError && usersList.length > 0 && (
          <div className="p-4 bg-white border-t-2 border-black flex items-center justify-between font-comic font-bold text-xs">
            <div>
              SHOWING PAGE {page} OF {totalPages} ({total} USERS TOTAL)
            </div>
            <div className="flex items-center gap-2">
              <button
                disabled={page <= 1}
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                className="p-1.5 bg-[#FFFBEA] hover:bg-yellow-200 border-2 border-black rounded shadow-[1px_1px_0_#000] disabled:opacity-40"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button
                disabled={page >= totalPages}
                onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                className="p-1.5 bg-[#FFFBEA] hover:bg-yellow-200 border-2 border-black rounded shadow-[1px_1px_0_#000] disabled:opacity-40"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}
      </div>

      {/* CREATE ADMIN / USER MODAL */}
      {isCreateOpen && (
        <div className="fixed inset-0 bg-black/60 z-[9999] flex items-center justify-center p-4">
          <div className="bg-[#FFFBEA] border-4 border-black p-6 rounded-lg shadow-[8px_8px_0_#000] max-w-lg w-full relative">
            <button
              onClick={() => setIsCreateOpen(false)}
              className="absolute top-4 right-4 p-1 hover:bg-black/10 rounded transition-colors"
            >
              <X className="w-5 h-5 text-black" />
            </button>

            <div className="flex items-center gap-3 text-primary mb-4 border-b-2 border-black/10 pb-3">
              <UserPlus className="w-6 h-6" />
              <h3 className="font-comic text-xl font-bold uppercase">CREATE NEW ADMIN / USER</h3>
            </div>

            <form onSubmit={handleCreateSubmit} className="space-y-4">
              {/* First Name & Last Name */}
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold font-comic uppercase text-gray-800 mb-1">
                    First Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={createForm.firstName}
                    onChange={(e) => setCreateForm({ ...createForm, firstName: e.target.value })}
                    placeholder="John"
                    className="w-full px-3 py-2 border-2 border-black rounded text-sm bg-white text-black font-sans focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold font-comic uppercase text-gray-800 mb-1">
                    Last Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={createForm.lastName}
                    onChange={(e) => setCreateForm({ ...createForm, lastName: e.target.value })}
                    placeholder="Doe"
                    className="w-full px-3 py-2 border-2 border-black rounded text-sm bg-white text-black font-sans focus:outline-none"
                  />
                </div>
              </div>

              {/* Email */}
              <div>
                <label className="block text-xs font-bold font-comic uppercase text-gray-800 mb-1">
                  Email Address *
                </label>
                <input
                  type="email"
                  required
                  value={createForm.email}
                  onChange={(e) => setCreateForm({ ...createForm, email: e.target.value })}
                  placeholder="admin@stripplaza.com"
                  className="w-full px-3 py-2 border-2 border-black rounded text-sm bg-white text-black font-sans focus:outline-none"
                />
              </div>

              {/* Username & Password */}
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold font-comic uppercase text-gray-800 mb-1">
                    Username
                  </label>
                  <input
                    type="text"
                    value={createForm.username}
                    onChange={(e) => setCreateForm({ ...createForm, username: e.target.value })}
                    placeholder="johndoe"
                    className="w-full px-3 py-2 border-2 border-black rounded text-sm bg-white text-black font-sans focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold font-comic uppercase text-gray-800 mb-1">
                    Password *
                  </label>
                  <input
                    type="password"
                    required
                    minLength={6}
                    value={createForm.password}
                    onChange={(e) => setCreateForm({ ...createForm, password: e.target.value })}
                    placeholder="••••••••"
                    className="w-full px-3 py-2 border-2 border-black rounded text-sm bg-white text-black font-sans focus:outline-none"
                  />
                </div>
              </div>

              {/* Role & Status */}
              <div>
                <label className="block text-xs font-bold font-comic uppercase text-gray-800 mb-1">
                  Account Role
                </label>
                <select
                  value={createForm.role}
                  onChange={(e) => setCreateForm({ ...createForm, role: e.target.value as "admin" | "user" })}
                  className="w-full px-3 py-2 border-2 border-black rounded text-xs font-comic font-bold bg-white text-black focus:outline-none"
                >
                  <option value="admin">ADMIN</option>
                  <option value="user">USER</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-bold font-comic uppercase text-gray-800 mb-1">
                  Account Status
                </label>
                <select
                  value={createForm.status}
                  onChange={(e) => setCreateForm({ ...createForm, status: e.target.value as CreateUserData["status"] })}
                  className="w-full px-3 py-2 border-2 border-black rounded text-xs font-comic font-bold bg-white text-black focus:outline-none"
                >
                  {STATUS_OPTIONS.map((opt) => (
                    <option key={opt.value} value={opt.value}>{opt.label}</option>
                  ))}
                </select>
              </div>

              <div className="flex justify-end gap-3 pt-3 border-t-2 border-black/10">
                <button
                  type="button"
                  onClick={() => setIsCreateOpen(false)}
                  className="px-4 py-2 bg-white hover:bg-gray-100 border-2 border-black rounded font-comic text-xs font-bold"
                >
                  CANCEL
                </button>
                <button
                  type="submit"
                  disabled={isCreating}
                  className="px-5 py-2 bg-primary text-primary-foreground hover:bg-primary/90 border-2 border-black rounded shadow-[2px_2px_0_#000] font-comic text-xs font-bold disabled:opacity-60"
                >
                  {isCreating ? "CREATING..." : "CREATE ACCOUNT"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* DELETE MODAL */}
      {deleteId && (
        <div className="fixed inset-0 bg-black/60 z-[9999] flex items-center justify-center p-4">
          <div className="bg-[#FFFBEA] border-4 border-black p-6 rounded-lg shadow-[8px_8px_0_#000] max-w-md w-full">
            <div className="flex items-center gap-3 text-red-600 mb-3">
              <AlertTriangle className="w-6 h-6" />
              <h3 className="font-comic text-xl font-bold uppercase">DELETE USER</h3>
            </div>
            <p className="text-sm font-sans text-gray-800 mb-6">
              Are you sure you want to permanently delete this user account? This cannot be undone.
            </p>
            <div className="flex justify-end gap-3">
              <button
                onClick={() => setDeleteId(null)}
                className="px-4 py-2 bg-white hover:bg-gray-100 border-2 border-black rounded font-comic text-xs font-bold"
              >
                CANCEL
              </button>
              <button
                onClick={handleDeleteUser}
                disabled={isDeleting}
                className="px-4 py-2 bg-primary text-primary-foreground hover:bg-primary/90 border-2 border-black rounded shadow-[2px_2px_0_#000] font-comic text-xs font-bold"
              >
                {isDeleting ? "DELETING..." : "DELETE USER"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
