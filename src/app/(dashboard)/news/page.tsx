"use client";

import { useState } from "react";
import { Plus, Search, Trash2, Edit3, X, AlertTriangle, Newspaper, ChevronLeft, ChevronRight, Image as ImageIcon, ThumbsUp, ThumbsDown, Bell, Share2 } from "lucide-react";
import {
  useGetNewsQuery,
  useCreateNewsMutation,
  useUpdateNewsMutation,
  useDeleteNewsMutation,
} from "@/for-redux/api/newsApi";

export interface NewsArticle {
  id?: string;
  _id?: string;
  title: string;
  category: string;
  content: string;
  isHeadline?: boolean;
  bannerImage?: string;
  publishedAt?: string;
  createdAt?: string;
  likesCount?: number;
  dislikesCount?: number;
  sharesCount?: number;
  notificationsCount?: number;
  subscriberCount?: number;
}

export default function NewsManagementPage() {
  const [search, setSearch] = useState("");
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("");
  const [page, setPage] = useState(1);
  const limit = 10;

  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [editingNews, setEditingNews] = useState<NewsArticle | null>(null);
  const [deleteId, setDeleteId] = useState<string | null>(null);

  // Form State
  const [formData, setFormData] = useState({
    title: "",
    category: "general",
    content: "",
    isHeadline: false,
  });
  const [bannerFile, setBannerFile] = useState<File | null>(null);

  const categoryOptions = [
    { value: "", label: "ALL CATEGORIES" },
    { value: "general", label: "GENERAL" },
    { value: "graphic_novel", label: "GRAPHIC NOVEL" },
    { value: "comic", label: "COMIC" },
    { value: "movie", label: "MOVIE" },
  ];

  const { data: response, isLoading, isError } = useGetNewsQuery({
    page,
    limit,
    search: query || undefined,
    category: category || undefined,
  }, {
    refetchOnMountOrArgChange: true,
  });

  const [createNews, { isLoading: isCreating }] = useCreateNewsMutation();
  const [updateNews, { isLoading: isUpdating }] = useUpdateNewsMutation();
  const [deleteNews, { isLoading: isDeleting }] = useDeleteNewsMutation();

  const newsList = Array.isArray(response?.data?.data)
    ? response.data.data
    : Array.isArray(response?.data?.news)
      ? response.data.news
      : Array.isArray(response?.data)
        ? response.data
        : Array.isArray(response)
          ? response
          : [];

  const totalRows = response?.data?.total ?? response?.meta?.pagination?.total ?? newsList.length;
  const totalPages = Math.max(1, Math.ceil(totalRows / limit));

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setPage(1);
    setQuery(search);
  };

  const openCreateModal = () => {
    setFormData({
      title: "",
      category: "general",
      content: "",
      isHeadline: false,
    });
    setBannerFile(null);
    setIsCreateOpen(true);
  };

  const openEditModal = (item: NewsArticle) => {
    setEditingNews(item);
    setFormData({
      title: item.title || "",
      category: item.category || "general",
      content: item.content || "",
      isHeadline: Boolean(item.isHeadline),
    });
    setBannerFile(null);
  };

  const handleToggleHeadline = async (item: NewsArticle) => {
    const newsId = item.id || item._id;
    if (!newsId) return;
    try {
      await updateNews({ id: newsId, data: { isHeadline: !item.isHeadline } }).unwrap();
    } catch (err: any) {
      alert(err?.data?.message || "Failed to toggle headline status");
    }
  };

  const handleFormSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.title || !formData.content) {
      alert("Please fill in title and content.");
      return;
    }

    try {
      const payload = new FormData();
      payload.append("title", formData.title);
      payload.append("category", formData.category);
      payload.append("content", formData.content);
      payload.append("isHeadline", String(formData.isHeadline));

      if (bannerFile) {
        payload.append("banner", bannerFile);
      }

      if (editingNews) {
        const newsId = editingNews.id || editingNews._id;
        if (!newsId) return;
        await updateNews({ id: newsId, data: payload }).unwrap();
        setEditingNews(null);
      } else {
        await createNews(payload).unwrap();
        setIsCreateOpen(false);
      }
    } catch (err: any) {
      console.error(err);
      alert(err?.data?.message || "Failed to save news article.");
    }
  };

  const handleDeleteConfirm = async () => {
    if (!deleteId) return;
    try {
      await deleteNews(deleteId).unwrap();
      setDeleteId(null);
    } catch (err: any) {
      console.error("Failed to delete news:", err);
      alert(err?.data?.message || "Failed to delete news article.");
    }
  };

  return (
    <div className="space-y-6">
      {/* PAGE HEADER */}
      <div className="bg-[#FFFBEA] border-2 border-black p-4 rounded-lg shadow-[4px_4px_0_#000] flex flex-col md:flex-row items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-primary text-primary-foreground border-2 border-black rounded shadow-[2px_2px_0_#000]">
            <Newspaper className="w-6 h-6 text-primary-foreground" />
          </div>
          <div>
            <h2 className="font-comic text-2xl md:text-3xl font-bold uppercase text-primary drop-shadow-[1px_1px_0_#000,_-1px_1px_0_#000,_1px_-1px_0_#000,_-1px_-1px_0_#000] leading-tight">
              NEWS MANAGEMENT
            </h2>
            <p className="text-xs text-gray-600 font-sans mt-1">
              Create, edit, search, and manage comic news articles, headlines, and updates.
            </p>
          </div>
        </div>

        <button
          onClick={openCreateModal}
          className="flex items-center gap-2 px-4 py-2.5 bg-primary hover:bg-primary/90 text-primary-foreground border-2 border-black rounded shadow-[3px_3px_0_#000] font-comic font-bold text-xs uppercase transition-all"
        >
          <Plus className="w-4 h-4" />
          <span>+ CREATE NEWS</span>
        </button>
      </div>

      {/* SEARCH AND CATEGORY FILTERS */}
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
              placeholder="Search news..."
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
          value={category}
          onChange={(e) => {
            setCategory(e.target.value);
            setPage(1);
          }}
          className="w-full md:w-56 px-3 py-2 border-2 border-black rounded text-xs font-comic font-bold bg-[#FFFBEA] text-black focus:outline-none"
        >
          {categoryOptions.map((opt) => (
            <option key={opt.value} value={opt.value}>
              {opt.label}
            </option>
          ))}
        </select>
      </div>

      {/* ARTICLES DATA TABLE */}
      <div className="bg-[#FFFBEA] border-2 border-black rounded-lg shadow-[4px_4px_0_#000] overflow-hidden">
        {isLoading ? (
          <div className="p-12 text-center font-comic font-bold text-lg">
            LOADING NEWS ARTICLES...
          </div>
        ) : isError ? (
          <div className="p-12 text-center font-comic font-bold text-red-600">
            Failed to load news articles from server.
          </div>
        ) : newsList.length === 0 ? (
          <div className="p-12 text-center font-comic font-bold text-gray-600">
            No news articles found. Click "+ CREATE NEWS" to publish one!
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm border-collapse">
              <thead>
                <tr className="bg-primary border-b-2 border-black font-comic font-bold text-primary-foreground text-xs uppercase">
                  <th className="p-3 border-r-2 border-black">NEWS</th>
                  <th className="p-3 border-r-2 border-black">CATEGORY</th>
                  <th className="p-3 border-r-2 border-black">HEADLINE</th>
                  <th className="p-3 border-r-2 border-black">PUBLISHED AT</th>
                  <th className="p-3 border-r-2 border-black text-center">STATS</th>
                  <th className="p-3 text-center">ACTIONS</th>
                </tr>
              </thead>
              <tbody className="divide-y-2 divide-black font-sans">
                {newsList.map((item: NewsArticle) => (
                  <tr key={item.id || item._id} className="hover:bg-yellow-50 transition-colors">
                    <td className="p-3 border-r-2 border-black">
                      <div className="flex items-center gap-3 max-w-xs">
                        {item.bannerImage ? (
                          <img
                            src={item.bannerImage}
                            alt={item.title}
                            className="h-10 w-14 rounded object-cover border-2 border-black shadow-[1px_1px_0_#000]"
                          />
                        ) : (
                          <div className="h-10 w-14 rounded bg-yellow-200 border-2 border-black flex items-center justify-center">
                            <ImageIcon className="w-5 h-5 text-black" />
                          </div>
                        )}
                        <div className="truncate">
                          <div className="font-bold text-black truncate">{item.title}</div>
                          <div className="text-xs text-gray-500 line-clamp-1">{item.content}</div>
                        </div>
                      </div>
                    </td>

                    <td className="p-3 border-r-2 border-black">
                      <span className="px-2 py-0.5 text-xs font-comic font-bold border border-black rounded bg-blue-100 uppercase">
                        {item.category || "General"}
                      </span>
                    </td>

                    <td className="p-3 border-r-2 border-black">
                      {item.isHeadline ? (
                        <span className="px-2 py-0.5 text-xs font-comic font-bold border border-black rounded bg-blue-600 text-white uppercase">
                          HEADLINE
                        </span>
                      ) : (
                        <span className="px-2 py-0.5 text-xs font-comic font-bold border border-black rounded bg-gray-100 text-gray-700 uppercase">
                          REGULAR
                        </span>
                      )}
                    </td>

                    <td className="p-3 border-r-2 border-black text-xs text-gray-700">
                      {item.publishedAt ? new Date(item.publishedAt).toLocaleDateString() : item.createdAt ? new Date(item.createdAt).toLocaleDateString() : "—"}
                    </td>

                    <td className="p-3 border-r-2 border-black text-center text-xs font-sans">
                      <div className="flex items-center justify-center gap-1.5 sm:gap-2">
                        {/* LIKE */}
                        <div
                          title={`Likes: ${item.likesCount ?? 0}`}
                          className="w-9 h-9 border-2 border-black bg-white rounded shadow-[2px_2px_0_#000] flex flex-col items-center justify-center p-0.5"
                        >
                          <ThumbsUp className="w-3.5 h-3.5 text-black" />
                          <span className="text-[9px] font-comic font-bold leading-none mt-0.5">{item.likesCount ?? 0}</span>
                        </div>

                        {/* DISLIKE */}
                        <div
                          title={`Dislikes: ${item.dislikesCount ?? 0}`}
                          className="w-9 h-9 border-2 border-black bg-white rounded shadow-[2px_2px_0_#000] flex flex-col items-center justify-center p-0.5"
                        >
                          <ThumbsDown className="w-3.5 h-3.5 text-black" />
                          <span className="text-[9px] font-comic font-bold leading-none mt-0.5">{item.dislikesCount ?? 0}</span>
                        </div>

                        {/* NOTIFICATION / BELL CLICKS */}
                        <div
                          title={`Notification Clicks: ${item.notificationsCount ?? item.subscriberCount ?? 0}`}
                          className="w-9 h-9 border-2 border-black bg-white rounded shadow-[2px_2px_0_#000] flex flex-col items-center justify-center p-0.5"
                        >
                          <Bell className="w-3.5 h-3.5 text-black" />
                          <span className="text-[9px] font-comic font-bold leading-none mt-0.5">
                            {item.notificationsCount ?? item.subscriberCount ?? 0}
                          </span>
                        </div>

                        {/* SHARE */}
                        <div
                          title={`Shares: ${item.sharesCount ?? 0}`}
                          className="w-9 h-9 border-2 border-black bg-white rounded shadow-[2px_2px_0_#000] flex flex-col items-center justify-center p-0.5"
                        >
                          <Share2 className="w-3.5 h-3.5 text-black" />
                          <span className="text-[9px] font-comic font-bold leading-none mt-0.5">{item.sharesCount ?? 0}</span>
                        </div>
                      </div>
                    </td>

                    <td className="p-3 text-center">
                      <div className="flex flex-col items-center justify-center gap-2">
                        <button
                          onClick={() => openEditModal(item)}
                          className="w-full max-w-[90px] justify-center px-2.5 py-1 bg-white hover:bg-yellow-100 text-black border-2 border-black rounded shadow-[1px_1px_0_#000] text-xs font-comic font-bold inline-flex items-center gap-1"
                        >
                          <Edit3 className="w-3.5 h-3.5" />
                          <span>EDIT</span>
                        </button>

                        <button
                          onClick={() => setDeleteId(item.id || item._id)}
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

        {/* PAGINATION */}
        <div className="p-4 bg-white border-t-2 border-black flex items-center justify-between font-comic font-bold text-xs">
          <div>
            SHOWING PAGE {page} OF {totalPages} ({totalRows} ITEMS TOTAL)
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
      </div>

      {/* CREATE / EDIT MODAL */}
      {(isCreateOpen || editingNews) && (
        <div className="fixed inset-0 bg-black/60 z-[9999] flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-[#FFFBEA] border-4 border-black p-6 rounded-lg shadow-[8px_8px_0_#000] max-w-lg w-full relative">
            <button
              onClick={() => {
                setIsCreateOpen(false);
                setEditingNews(null);
              }}
              className="absolute top-4 right-4 p-1 bg-white border-2 border-black rounded hover:bg-gray-100"
            >
              <X className="w-5 h-5" />
            </button>

            <h3 className="font-comic text-xl font-bold uppercase mb-4 text-black border-b-2 border-black pb-2">
              {editingNews ? "EDIT NEWS" : "CREATE NEW NEWS"}
            </h3>

            <form onSubmit={handleFormSubmit} className="space-y-4 font-sans text-sm">
              <div>
                <label className="block font-comic font-bold text-xs uppercase mb-1">
                  TITLE
                </label>
                <input
                  type="text"
                  required
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  placeholder="News Article Title..."
                  className="w-full p-2 border-2 border-black rounded bg-white text-black focus:outline-none"
                />
              </div>

              <div>
                <label className="block font-comic font-bold text-xs uppercase mb-1">
                  CATEGORY
                </label>
                <select
                  value={formData.category}
                  onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                  className="w-full p-2 border-2 border-black rounded bg-white font-comic font-bold text-xs uppercase"
                >
                  {categoryOptions
                    .filter((opt) => opt.value !== "")
                    .map((opt) => (
                      <option key={opt.value} value={opt.value}>
                        {opt.label}
                      </option>
                    ))}
                </select>
              </div>

              <div className="flex items-center gap-2 pt-1">
                <input
                  type="checkbox"
                  id="isHeadline"
                  checked={formData.isHeadline}
                  onChange={(e) => setFormData({ ...formData, isHeadline: e.target.checked })}
                  className="w-4 h-4 accent-[#FFD700] border-2 border-black rounded cursor-pointer"
                />
                <label htmlFor="isHeadline" className="font-comic font-bold text-xs uppercase cursor-pointer">
                  SET AS HEADLINE
                </label>
              </div>

              <div>
                <label className="block font-comic font-bold text-xs uppercase mb-1">
                  CONTENT
                </label>
                <textarea
                  required
                  rows={5}
                  value={formData.content}
                  onChange={(e) => setFormData({ ...formData, content: e.target.value })}
                  placeholder="News article content body..."
                  className="w-full p-2 border-2 border-black rounded bg-white text-black focus:outline-none"
                />
              </div>

              <div>
                <label className="block font-comic font-bold text-xs uppercase mb-1">
                  BANNER IMAGE {editingNews && "(OPTIONAL)"}
                </label>
                <input
                  type="file"
                  accept="image/*"
                  onChange={(e) => e.target.files && setBannerFile(e.target.files[0])}
                  className="w-full p-1 border-2 border-black rounded bg-white text-xs font-sans"
                />
                {editingNews && (
                  <span className="text-[11px] text-gray-500 font-sans mt-0.5 block">
                    Leave blank to keep existing banner image.
                  </span>
                )}
              </div>

              <div className="flex justify-end gap-3 pt-4 border-t-2 border-black">
                <button
                  type="button"
                  onClick={() => {
                    setIsCreateOpen(false);
                    setEditingNews(null);
                  }}
                  className="px-4 py-2 bg-white hover:bg-gray-100 border-2 border-black rounded font-comic text-xs font-bold"
                >
                  CANCEL
                </button>
                <button
                  type="submit"
                  disabled={isCreating || isUpdating}
                  className="px-4 py-2 bg-primary hover:bg-primary/90 text-primary-foreground border-2 border-black rounded shadow-[2px_2px_0_#000] font-comic text-xs font-bold uppercase"
                >
                  {isCreating ? "CREATING..." : isUpdating ? "UPDATING..." : editingNews ? "SAVE CHANGES" : "CREATE"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* DELETE CONFIRMATION MODAL */}
      {deleteId && (
        <div className="fixed inset-0 bg-black/60 z-[9999] flex items-center justify-center p-4">
          <div className="bg-[#FFFBEA] border-4 border-black p-6 rounded-lg shadow-[8px_8px_0_#000] max-w-md w-full">
            <div className="flex items-center gap-3 text-red-600 mb-3">
              <AlertTriangle className="w-6 h-6" />
              <h3 className="font-comic text-xl font-bold uppercase">DELETE NEWS ARTICLE</h3>
            </div>
            <p className="text-sm font-sans text-gray-800 mb-6">
              Are you sure you want to delete this news article? This action cannot be undone.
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
                {isDeleting ? "DELETING..." : "DELETE NEWS"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
