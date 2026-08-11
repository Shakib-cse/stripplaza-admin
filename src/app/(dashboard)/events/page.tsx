"use client";

import { useState } from "react";
import { Plus, Search, Calendar, Trash2, Edit3, X, AlertTriangle, Star } from "lucide-react";
import {
  useGetEventsQuery,
  useCreateEventMutation,
  useUpdateEventMutation,
  useDeleteEventMutation,
} from "@/for-redux/api/eventApi";

// Matches backend Prisma EventCategory enum
const EVENT_CATEGORY_OPTIONS = [
  { value: "fairs", label: "Fairs" },
  { value: "events", label: "Events" },
];

const defaultForm = {
  title: "",
  category: "events" as "fairs" | "events",
  startDate: "",
  endDate: "",
  location: "",
  description: "",
  isFeatured: false,
};

export interface EventItem {
  id?: string;
  _id?: string;
  title: string;
  category: "fairs" | "events";
  startDate: string;
  endDate: string;
  location: string;
  description: string;
  bannerImage?: string;
  isFeatured?: boolean;
}

export default function EventsManagementPage() {
  const [search, setSearch] = useState("");
  const [query, setQuery] = useState("");
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [editingEvent, setEditingEvent] = useState<EventItem | null>(null);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [bannerFile, setBannerFile] = useState<File | null>(null);
  const [formData, setFormData] = useState({ ...defaultForm });

  const { data: response, isLoading, isError } = useGetEventsQuery({
    search: query || undefined,
  });

  const [createEvent, { isLoading: isCreating }] = useCreateEventMutation();
  const [updateEvent, { isLoading: isUpdating }] = useUpdateEventMutation();
  const [deleteEvent, { isLoading: isDeleting }] = useDeleteEventMutation();

  const eventsList = Array.isArray(response?.data?.events)
    ? response.data.events
    : Array.isArray(response?.data)
      ? response.data
      : Array.isArray(response)
        ? response
        : [];

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setQuery(search);
  };

  // Convert local datetime-local string → ISO string for backend
  const toISO = (localStr: string) => {
    if (!localStr) return "";
    return new Date(localStr).toISOString();
  };

  // Convert ISO/DB date → datetime-local format (YYYY-MM-DDTHH:mm)
  const toDatetimeLocal = (isoStr: string) => {
    if (!isoStr) return "";
    try {
      const d = new Date(isoStr);
      const pad = (n: number) => String(n).padStart(2, "0");
      return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
    } catch {
      return "";
    }
  };

  const openCreateModal = () => {
    setFormData({ ...defaultForm });
    setBannerFile(null);
    setIsCreateOpen(true);
  };

  const openEditModal = (evt: EventItem) => {
    setEditingEvent(evt);
    setBannerFile(null);
    setFormData({
      title: evt.title || "",
      category: evt.category || "events",
      startDate: toDatetimeLocal(evt.startDate),
      endDate: toDatetimeLocal(evt.endDate),
      location: evt.location || "",
      description: evt.description || "",
      isFeatured: Boolean(evt.isFeatured),
    });
  };

  const handleFormSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.startDate || !formData.endDate) {
      alert("Please set both start date and end date.");
      return;
    }

    try {
      const payload = new FormData();
      payload.append("title", formData.title);
      payload.append("category", formData.category);
      payload.append("startDate", toISO(formData.startDate));
      payload.append("endDate", toISO(formData.endDate));
      payload.append("location", formData.location);
      payload.append("description", formData.description);
      payload.append("isFeatured", String(formData.isFeatured));
      if (bannerFile) payload.append("banner", bannerFile);

      if (editingEvent) {
        const eventId = editingEvent.id || editingEvent._id;
        if (!eventId) return;
        await updateEvent({ id: eventId, data: payload }).unwrap();
        setEditingEvent(null);
      } else {
        await createEvent(payload).unwrap();
        setIsCreateOpen(false);
      }
    } catch (err: any) {
      console.error(err);
      alert(err?.data?.message || "Failed to save event.");
    }
  };

  const handleDeleteConfirm = async () => {
    if (!deleteId) return;
    try {
      await deleteEvent(deleteId).unwrap();
      setDeleteId(null);
    } catch (err: any) {
      alert(err?.data?.message || "Failed to delete event.");
    }
  };

  return (
    <div className="space-y-6">
      {/* HEADER */}
      <div className="bg-[#FFFBEA] border-2 border-black p-4 rounded-lg shadow-[4px_4px_0_#000] flex flex-col md:flex-row items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-primary text-primary-foreground border-2 border-black rounded shadow-[2px_2px_0_#000]">
            <Calendar className="w-6 h-6 text-primary-foreground" />
          </div>
          <div>
            <h2 className="font-comic text-2xl md:text-3xl font-bold uppercase text-primary drop-shadow-[1px_1px_0_#000,_-1px_1px_0_#000,_1px_-1px_0_#000,_-1px_-1px_0_#000] leading-tight">
              AGENDA MANAGEMENT
            </h2>
            <p className="text-xs text-gray-600 font-sans mt-1">
              Organize comic fairs, conventions, signings, and stripbeurs events.
            </p>
          </div>
        </div>

        <button
          onClick={openCreateModal}
          className="flex items-center gap-2 px-4 py-2 bg-primary hover:bg-primary/90 text-primary-foreground border-2 border-black rounded shadow-[3px_3px_0_#000] font-comic font-bold text-xs uppercase"
        >
          <Plus className="w-4 h-4" />
          <span>+ CREATE EVENT</span>
        </button>
      </div>

      {/* SEARCH */}
      <div className="bg-white border-2 border-black p-4 rounded-lg shadow-[4px_4px_0_#000]">
        <form onSubmit={handleSearchSubmit} className="flex items-center gap-2 max-w-md">
          <div className="relative w-full">
            <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-gray-500">
              <Search className="w-4 h-4" />
            </span>
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search event title or location..."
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
      </div>

      {/* EVENTS TABLE */}
      <div className="bg-[#FFFBEA] border-2 border-black rounded-lg shadow-[4px_4px_0_#000] overflow-hidden">
        {isLoading ? (
          <div className="p-12 text-center font-comic font-bold text-lg">LOADING EVENTS...</div>
        ) : isError ? (
          <div className="p-12 text-center font-comic font-bold text-red-600">Failed to load events.</div>
        ) : eventsList.length === 0 ? (
          <div className="p-12 text-center font-comic font-bold text-gray-600">
            No events found. Click &quot;+ CREATE EVENT&quot; to add one!
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm border-collapse">
              <thead>
                <tr className="bg-primary border-b-2 border-black font-comic font-bold text-primary-foreground text-xs uppercase">
                  <th className="p-3 border-r-2 border-black">EVENT TITLE</th>
                  <th className="p-3 border-r-2 border-black">CATEGORY</th>
                  <th className="p-3 border-r-2 border-black">LOCATION</th>
                  <th className="p-3 border-r-2 border-black">START DATE</th>
                  <th className="p-3 border-r-2 border-black">END DATE</th>
                  <th className="p-3 border-r-2 border-black text-center">FEATURED</th>
                  <th className="p-3 text-center">ACTIONS</th>
                </tr>
              </thead>
              <tbody className="divide-y-2 divide-black font-sans">
                {eventsList.map((evt: EventItem) => (
                  <tr key={evt.id || evt._id} className="hover:bg-yellow-50 transition-colors">
                    <td className="p-3 border-r-2 border-black">
                      <div className="font-bold text-black">{evt.title}</div>
                      <div className="text-xs text-gray-500 line-clamp-1">{evt.description}</div>
                    </td>
                    <td className="p-3 border-r-2 border-black">
                      <span className="px-2 py-0.5 text-xs font-comic font-bold border border-black rounded bg-blue-100 uppercase">
                        {evt.category || "—"}
                      </span>
                    </td>
                    <td className="p-3 border-r-2 border-black text-xs">{evt.location || "—"}</td>
                    <td className="p-3 border-r-2 border-black text-xs">
                      {evt.startDate ? new Date(evt.startDate).toLocaleString() : "—"}
                    </td>
                    <td className="p-3 border-r-2 border-black text-xs">
                      {evt.endDate ? new Date(evt.endDate).toLocaleString() : "—"}
                    </td>
                    <td className="p-3 border-r-2 border-black text-center">
                      {evt.isFeatured ? (
                        <Star className="w-4 h-4 text-yellow-500 fill-yellow-400 mx-auto" />
                      ) : (
                        <span className="text-gray-300 text-xs">—</span>
                      )}
                    </td>
                    <td className="p-3 text-center">
                      <div className="flex flex-col items-center justify-center gap-2">
                        <button
                          onClick={() => openEditModal(evt)}
                          className="w-full max-w-[90px] justify-center px-2.5 py-1 bg-white hover:bg-yellow-100 text-black border-2 border-black rounded shadow-[1px_1px_0_#000] text-xs font-comic font-bold inline-flex items-center gap-1"
                        >
                          <Edit3 className="w-3.5 h-3.5" />
                          <span>EDIT</span>
                        </button>
                        <button
                          onClick={() => setDeleteId(evt.id || evt._id)}
                          className="w-full max-w-[90px] justify-center px-2.5 py-1 bg-primary hover:bg-primary/90 text-primary-foreground border-2 border-black rounded shadow-[1px_1px_0_#000] text-xs font-comic font-bold inline-flex items-center gap-1"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                          <span>DELETE</span>
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* CREATE / EDIT MODAL */}
      {(isCreateOpen || editingEvent) && (
        <div className="fixed inset-0 bg-black/60 z-[9999] overflow-y-auto">
          <div className="flex min-h-full items-center justify-center p-4 py-8">
          <div className="bg-white border-2 border-gray-200 rounded-2xl shadow-2xl max-w-lg w-full relative">
            {/* Modal Header */}
            <div className="flex items-center justify-between p-6 border-b border-gray-100">
              <h3 className="text-xl font-bold text-gray-900">
                {editingEvent ? "Edit Event" : "Create New Event"}
              </h3>
              <button
                onClick={() => {
                  setIsCreateOpen(false);
                  setEditingEvent(null);
                }}
                className="p-1.5 rounded-full hover:bg-gray-100 transition-colors"
              >
                <X className="w-5 h-5 text-gray-500" />
              </button>
            </div>

            {/* Modal Body */}
            <form onSubmit={handleFormSubmit} className="p-6 space-y-5">

              {/* Title */}
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1.5">Title</label>
                <input
                  type="text"
                  required
                  minLength={3}
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  placeholder="Event title..."
                  className="w-full px-3 py-2.5 border border-gray-300 rounded-lg text-sm text-gray-900 bg-white focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary transition-colors"
                />
              </div>

              {/* Category */}
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1.5">Category</label>
                <select
                  value={formData.category}
                  onChange={(e) => setFormData({ ...formData, category: e.target.value as "fairs" | "events" })}
                  className="w-full px-3 py-2.5 border border-gray-300 rounded-lg text-sm text-gray-900 bg-white focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary transition-colors appearance-none"
                  style={{ backgroundImage: "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='16' height='16' viewBox='0 0 24 24' fill='none' stroke='%236b7280' stroke-width='2'%3E%3Cpolyline points='6 9 12 15 18 9'%3E%3C/polyline%3E%3C/svg%3E\")", backgroundRepeat: "no-repeat", backgroundPosition: "right 12px center", paddingRight: "40px" }}
                >
                  {EVENT_CATEGORY_OPTIONS.map((opt) => (
                    <option key={opt.value} value={opt.value}>
                      {opt.label}
                    </option>
                  ))}
                </select>
              </div>

              {/* Start Date & End Date — side by side */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-1.5">Start Date</label>
                  <input
                    type="datetime-local"
                    required
                    value={formData.startDate}
                    onChange={(e) => setFormData({ ...formData, startDate: e.target.value })}
                    className="w-full px-3 py-2.5 border border-gray-300 rounded-lg text-sm text-gray-900 bg-white focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary transition-colors"
                  />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-1.5">End Date</label>
                  <input
                    type="datetime-local"
                    required
                    value={formData.endDate}
                    onChange={(e) => setFormData({ ...formData, endDate: e.target.value })}
                    className="w-full px-3 py-2.5 border border-gray-300 rounded-lg text-sm text-gray-900 bg-white focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary transition-colors"
                  />
                </div>
              </div>

              {/* Location */}
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1.5">Location</label>
                <input
                  type="text"
                  required
                  minLength={3}
                  value={formData.location}
                  onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                  placeholder="Event venue or city..."
                  className="w-full px-3 py-2.5 border border-gray-300 rounded-lg text-sm text-gray-900 bg-white focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary transition-colors"
                />
              </div>

              {/* Description */}
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1.5">Description</label>
                <textarea
                  required
                  minLength={10}
                  rows={4}
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  placeholder="Event description (min 10 characters)..."
                  className="w-full px-3 py-2.5 border border-gray-300 rounded-lg text-sm text-gray-900 bg-white focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary transition-colors resize-y"
                />
              </div>

              {/* Featured Event checkbox */}
              <div className="flex items-center gap-2.5">
                <input
                  type="checkbox"
                  id="isFeatured"
                  checked={formData.isFeatured}
                  onChange={(e) => setFormData({ ...formData, isFeatured: e.target.checked })}
                  className="w-4 h-4 rounded border-gray-300 text-primary cursor-pointer accent-primary"
                />
                <label htmlFor="isFeatured" className="text-sm font-semibold text-gray-700 cursor-pointer select-none">
                  Featured Event
                </label>
              </div>

              {/* Banner Image — file upload */}
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1.5">Banner Image</label>
                <input
                  type="file"
                  accept="image/*"
                  onChange={(e) => e.target.files && setBannerFile(e.target.files[0])}
                  className="w-full px-3 py-2.5 border border-gray-300 rounded-lg text-sm text-gray-500 bg-white file:mr-3 file:py-1 file:px-3 file:rounded-md file:border-0 file:text-sm file:font-medium file:bg-gray-100 file:text-gray-700 hover:file:bg-gray-200 cursor-pointer transition-colors focus:outline-none"
                />
                {editingEvent && !bannerFile && (
                  <p className="text-xs text-gray-400 mt-1">Leave blank to keep existing banner image.</p>
                )}
              </div>

              {/* Actions */}
              <div className="flex justify-end gap-3 pt-2 border-t border-gray-100">
                <button
                  type="button"
                  onClick={() => {
                    setIsCreateOpen(false);
                    setEditingEvent(null);
                  }}
                  className="px-5 py-2 bg-white hover:bg-gray-50 text-gray-700 border border-gray-300 rounded-lg text-sm font-semibold transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isCreating || isUpdating}
                  className="px-5 py-2 bg-primary hover:bg-primary/90 text-white rounded-lg text-sm font-semibold shadow-sm transition-colors disabled:opacity-60"
                >
                  {isCreating ? "Creating..." : isUpdating ? "Updating..." : editingEvent ? "Save Changes" : "Create"}
                </button>
              </div>
            </form>
          </div>
          </div>
        </div>
      )}

      {/* DELETE MODAL */}
      {deleteId && (
        <div className="fixed inset-0 bg-black/60 z-[9999] flex items-center justify-center p-4">
          <div className="bg-[#FFFBEA] border-4 border-black p-6 rounded-lg shadow-[8px_8px_0_#000] max-w-md w-full">
            <div className="flex items-center gap-3 text-red-600 mb-3">
              <AlertTriangle className="w-6 h-6" />
              <h3 className="font-comic text-xl font-bold uppercase">DELETE EVENT</h3>
            </div>
            <p className="text-sm font-sans text-gray-800 mb-6">
              Are you sure you want to delete this event? This action cannot be undone.
            </p>
            <div className="flex justify-end gap-3">
              <button
                onClick={() => setDeleteId(null)}
                className="px-4 py-2 bg-white hover:bg-gray-100 border-2 border-black rounded font-comic text-xs font-bold"
              >
                CANCEL
              </button>
              <button
                onClick={handleDeleteConfirm}
                disabled={isDeleting}
                className="px-4 py-2 bg-primary text-primary-foreground hover:bg-primary/90 border-2 border-black rounded shadow-[2px_2px_0_#000] font-comic text-xs font-bold"
              >
                {isDeleting ? "DELETING..." : "DELETE EVENT"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
