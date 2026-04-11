import React, { useEffect, useMemo, useRef, useState } from "react";
import axios from "axios";
import { Trophy, BadgeCheck, BadgeX, Search, Sparkles, ArrowUpDown, Plus, Pencil, Trash2 } from "lucide-react";
import { toast } from "react-toastify";
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";
import { useSearchParams } from "react-router-dom";
import CreateAchivements from "./createAchivements";
import UpdateAchivement from "./updateAchivement";
import ConfirmationDialog from "../../../components/confirmationDialog";

export default function ShowAchivements({ isDarkMode }) {
  const [searchParams, setSearchParams] = useSearchParams();
  const [achivements, setAchivements] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [sortBy, setSortBy] = useState("createdAt");
  const [sortDirection, setSortDirection] = useState("desc");
  const [isDeletingId, setIsDeletingId] = useState(null);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [achivementToDelete, setAchivementToDelete] = useState(null);
  const [imagePreviewById, setImagePreviewById] = useState({});
  const imagePreviewRef = useRef({});

  const fetchAchivements = async () => {
    try {
      setIsLoading(true);
      const token = localStorage.getItem("token");
      const response = await axios.get(
        `${import.meta.env.VITE_BACKEND_URL}/api/achivements`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      const data = response?.data?.achivements;
      setAchivements(Array.isArray(data) ? data : []);

      if (import.meta.env.DEV && Array.isArray(data) && data.length > 0) {
        console.log("[Achivements] Sample object:", data[0]);
      }
    } catch (error) {
      console.error("Error fetching achivements:", error);
      toast.error(error?.response?.data?.message || "Failed to load achivements");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchAchivements();
  }, []);

  const filteredAchivements = useMemo(() => {
    if (!searchQuery.trim()) return achivements;
    const q = searchQuery.toLowerCase();

    return achivements.filter((a) =>
      [a.achivementId, a.code, a.name, a.description]
        .filter(Boolean)
        .some((v) => String(v).toLowerCase().includes(q))
    );
  }, [achivements, searchQuery]);

  const sortedAchivements = useMemo(() => {
    const data = [...filteredAchivements];

    data.sort((a, b) => {
      let aValue;
      let bValue;

      switch (sortBy) {
        case "name":
          aValue = (a.name || "").toLowerCase();
          bValue = (b.name || "").toLowerCase();
          break;
        case "code":
          aValue = (a.code || "").toLowerCase();
          bValue = (b.code || "").toLowerCase();
          break;
        case "achivementId":
          aValue = (a.achivementId || "").toLowerCase();
          bValue = (b.achivementId || "").toLowerCase();
          break;
        case "status":
          aValue = a.isActive ? 1 : 0;
          bValue = b.isActive ? 1 : 0;
          break;
        case "createdAt":
        default:
          aValue = new Date(a.createdAt || 0).getTime();
          bValue = new Date(b.createdAt || 0).getTime();
          break;
      }

      if (aValue < bValue) return sortDirection === "asc" ? -1 : 1;
      if (aValue > bValue) return sortDirection === "asc" ? 1 : -1;
      return 0;
    });

    return data;
  }, [filteredAchivements, sortBy, sortDirection]);

  const total = achivements.length;
  const activeCount = achivements.filter((a) => a.isActive).length;
  const inactiveCount = total - activeCount;

  const panelClass = isDarkMode
    ? "bg-gray-800 border-gray-700 text-white"
    : "bg-white border-gray-200 text-gray-800";

  const subTextClass = isDarkMode ? "text-gray-400" : "text-gray-500";
  const isCreatePage = searchParams.get("view") === "create-achivement";
  const isUpdatePage = searchParams.get("view") === "update-achivement";
  const updateId = searchParams.get("id") || "";

  const getAchivementImageUrl = (a) => {
    const directCandidate =
      a?.iconUrl ||
      a?.imageUrl ||
      a?.image ||
      a?.icon ||
      a?.imagePath ||
      a?.iconPath ||
      a?.icon_image ||
      a?.achievementIcon ||
      a?.achievementImage ||
      a?.photoUrl ||
      a?.photo ||
      a?.pictureUrl ||
      a?.picture ||
      a?.avatarUrl ||
      a?.avatar ||
      "";

    if (typeof directCandidate === "string") return directCandidate;
    if (directCandidate && typeof directCandidate === "object") {
      return (
        directCandidate.publicUrl ||
        directCandidate.url ||
        directCandidate.secure_url ||
        directCandidate.path ||
        directCandidate.key ||
        directCandidate.location ||
        directCandidate.fileUrl ||
        directCandidate.filePath ||
        ""
      );
    }

    return "";
  };

  const getResolvedAchivementImageUrl = (a) => {
    const image = getAchivementImageUrl(a);
    if (!image) return "";
    if (/^https?:\/\//i.test(image) || image.startsWith("blob:") || image.startsWith("data:")) {
      return image;
    }
    const base = (import.meta.env.VITE_BACKEND_URL || "").replace(/\/+$/, "");
    const normalizedImagePath = String(image).replace(/\\/g, "/");
    const path = normalizedImagePath.startsWith("/")
      ? normalizedImagePath
      : `/${normalizedImagePath}`;
    return base ? `${base}${path}` : image;
  };

  const revokeBlobUrls = (map) => {
    Object.values(map || {}).forEach((value) => {
      if (typeof value === "string" && value.startsWith("blob:")) {
        URL.revokeObjectURL(value);
      }
    });
  };

  const getAchivementInitials = (a) =>
    (a?.name?.trim() || a?.code?.trim() || "AC")
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((part) => part[0])
      .join("")
      .toUpperCase();

  const formatDate = (value) => {
    if (!value) return "-";
    const date = new Date(value);
    return Number.isNaN(date.getTime()) ? "-" : date.toLocaleString();
  };

  const generateReport = () => {
    if (sortedAchivements.length === 0) {
      toast.warning("No achivements available for report");
      return;
    }

    const doc = new jsPDF();

    // Header aligned with notification report style.
    doc.setFontSize(22);
    doc.setTextColor(20, 20, 20);
    doc.text("Achivement Center Report", 14, 22);

    doc.setFontSize(10);
    doc.setTextColor(100, 100, 100);
    const reportDate = new Date().toLocaleString();
    doc.text(`Generated on: ${reportDate}`, 14, 30);

    // Executive summary based on currently filtered/sorted records.
    const totalListed = sortedAchivements.length;
    const totalActive = sortedAchivements.filter((a) => a.isActive).length;
    const totalInactive = totalListed - totalActive;
    const withImageCount = sortedAchivements.filter((a) => Boolean(getAchivementImageUrl(a))).length;
    const withoutImageCount = totalListed - withImageCount;
    const getPercent = (count) => (totalListed > 0 ? ((count / totalListed) * 100).toFixed(1) : 0);

    doc.setFontSize(14);
    doc.setTextColor(40, 40, 40);
    doc.text("Executive Summary (Filtered Results)", 14, 45);

    doc.setFontSize(10);
    doc.setTextColor(60, 60, 60);
    doc.text(`Total Listed Achivements: ${totalListed}`, 14, 55);
    doc.text(`Active: ${getPercent(totalActive)}%  (${totalActive})`, 14, 62);
    doc.text(`Inactive: ${getPercent(totalInactive)}%  (${totalInactive})`, 14, 69);
    doc.text(`With Image: ${getPercent(withImageCount)}%  (${withImageCount})`, 95, 62);
    doc.text(`Without Image: ${getPercent(withoutImageCount)}%  (${withoutImageCount})`, 95, 69);

    doc.setDrawColor(200, 200, 200);
    doc.line(14, 76, 196, 76);

    const tableColumn = ["Created", "Status", "Code", "Name", "Achivement ID", "Description"];
    const tableRows = sortedAchivements.map((a) => {
      const createdAt = new Date(a.createdAt || Date.now()).toLocaleDateString([], {
        month: "short",
        day: "numeric",
        year: "numeric",
      });

      return [
        createdAt,
        a.isActive ? "ACTIVE" : "INACTIVE",
        a.code || "-",
        a.name || "-",
        a.achivementId || "-",
        a.description || "-",
      ];
    });

    autoTable(doc, {
      head: [tableColumn],
      body: tableRows,
      startY: 85,
      theme: "grid",
      headStyles: { fillColor: [34, 197, 94], textColor: [255, 255, 255], fontStyle: "bold" },
      alternateRowStyles: { fillColor: [249, 250, 251] },
      styles: { fontSize: 9, cellPadding: 4, textColor: [40, 40, 40] },
      columnStyles: {
        0: { cellWidth: 26 },
        1: { cellWidth: 20 },
        2: { cellWidth: 24 },
        3: { cellWidth: 32 },
        4: { cellWidth: 28 },
      },
    });

    const pageCount = doc.internal.getNumberOfPages();
    for (let i = 1; i <= pageCount; i++) {
      doc.setPage(i);
      doc.setFontSize(8);
      doc.setTextColor(150, 150, 150);
      doc.text(
        `LifeOnLand-SDG15 Web Application | Page ${i} of ${pageCount}`,
        14,
        doc.internal.pageSize.height - 10
      );
    }

    doc.save(`Achivements_Report_${new Date().getTime()}.pdf`);
    toast.info("Report downloaded successfully to your device!");
  };

  const getAchivementIdentifier = (a) => a?.achivementId || a?._id || a?.code;

  useEffect(() => {
    let isDisposed = false;

    const buildImagePreviewMap = async () => {
      const token = localStorage.getItem("token");
      const entries = await Promise.all(
        achivements.map(async (a) => {
          const identifier = getAchivementIdentifier(a);
          const resolvedUrl = getResolvedAchivementImageUrl(a);

          if (!identifier || !resolvedUrl) {
            return null;
          }

          if (resolvedUrl.startsWith("blob:") || resolvedUrl.startsWith("data:")) {
            return [identifier, resolvedUrl];
          }

          try {
            const response = await axios.get(resolvedUrl, {
              responseType: "blob",
              headers: token ? { Authorization: `Bearer ${token}` } : undefined,
            });

            if (response?.data instanceof Blob) {
              return [identifier, URL.createObjectURL(response.data)];
            }
          } catch {
            return [identifier, resolvedUrl];
          }

          return [identifier, resolvedUrl];
        })
      );

      if (isDisposed) {
        const toDispose = Object.fromEntries(entries.filter(Boolean));
        revokeBlobUrls(toDispose);
        return;
      }

      const nextMap = Object.fromEntries(entries.filter(Boolean));
      revokeBlobUrls(imagePreviewRef.current);
      imagePreviewRef.current = nextMap;
      setImagePreviewById(nextMap);
    };

    buildImagePreviewMap();

    return () => {
      isDisposed = true;
    };
  }, [achivements]);

  useEffect(() => {
    return () => {
      revokeBlobUrls(imagePreviewRef.current);
    };
  }, []);

  const openCreatePage = () => {
    const nextParams = new URLSearchParams(searchParams);
    nextParams.set("view", "create-achivement");
    setSearchParams(nextParams);
  };

  const closeCreatePage = () => {
    const nextParams = new URLSearchParams(searchParams);
    nextParams.delete("view");
    setSearchParams(nextParams);
  };

  const handleCreateSuccess = () => {
    closeCreatePage();
    fetchAchivements();
  };

  const openUpdatePage = (a) => {
    const identifier = getAchivementIdentifier(a);
    if (!identifier) {
      toast.error("Unable to identify achivement for update");
      return;
    }

    const nextParams = new URLSearchParams(searchParams);
    nextParams.set("view", "update-achivement");
    nextParams.set("id", identifier);
    setSearchParams(nextParams);
  };

  const closeUpdatePage = () => {
    const nextParams = new URLSearchParams(searchParams);
    nextParams.delete("view");
    nextParams.delete("id");
    setSearchParams(nextParams);
  };

  const handleUpdateSuccess = () => {
    closeUpdatePage();
    fetchAchivements();
  };

  const openDeleteDialog = (a) => {
    setAchivementToDelete(a);
    setIsDeleteDialogOpen(true);
  };

  const closeDeleteDialog = () => {
    setIsDeleteDialogOpen(false);
    setAchivementToDelete(null);
  };

  const handleDeleteAchivement = async (a) => {
    const identifier = getAchivementIdentifier(a);
    if (!identifier) {
      toast.error("Unable to identify achivement for deletion");
      return;
    }

    try {
      setIsDeletingId(identifier);
      const token = localStorage.getItem("token");
      await axios.delete(
        `${import.meta.env.VITE_BACKEND_URL}/api/achivements/${identifier}`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      toast.success("Achivement deleted successfully");
      fetchAchivements();
    } catch (error) {
      console.error("Error deleting achivement:", error);
      toast.error(error?.response?.data?.message || "Failed to delete achivement");
    } finally {
      setIsDeletingId(null);
    }
  };

  if (isCreatePage) {
    return (
      <div className={`w-full space-y-6 ${isDarkMode ? "text-white" : "text-gray-800"}`}>
        <div>
          <h2 className="text-3xl font-extrabold tracking-tight">Create Achivement</h2>
          <p className={`text-sm mt-1 font-medium ${subTextClass}`}>
            Add a new achivement to the system.
          </p>
        </div>

        <CreateAchivements
          isDarkMode={isDarkMode}
          onBack={closeCreatePage}
          onSuccess={handleCreateSuccess}
        />
      </div>
    );
  }

  if (isUpdatePage) {
    const achivementForUpdate = achivements.find(
      (a) => String(getAchivementIdentifier(a)) === String(updateId)
    );

    return (
      <div className={`w-full space-y-6 ${isDarkMode ? "text-white" : "text-gray-800"}`}>
        <div>
          <h2 className="text-3xl font-extrabold tracking-tight">Update Achivement</h2>
          <p className={`text-sm mt-1 font-medium ${subTextClass}`}>
            Edit achivement details and save your changes.
          </p>
        </div>

        {isLoading ? (
          <div className={`rounded-2xl border p-8 text-center font-semibold ${panelClass}`}>
            Loading achivement...
          </div>
        ) : !achivementForUpdate ? (
          <div className={`rounded-2xl border p-8 space-y-3 ${panelClass}`}>
            <p className="font-semibold">Selected achivement was not found.</p>
            <button
              type="button"
              onClick={closeUpdatePage}
              className="bg-gray-600 hover:bg-gray-500 text-white px-4 py-2 rounded-xl font-bold transition-colors"
            >
              Back to Achivements
            </button>
          </div>
        ) : (
          <UpdateAchivement
            isDarkMode={isDarkMode}
            initialData={achivementForUpdate}
            onBack={closeUpdatePage}
            onSuccess={handleUpdateSuccess}
          />
        )}
      </div>
    );
  }

  return (
    <div className={`w-full space-y-6 ${isDarkMode ? "text-white" : "text-gray-800"}`}>
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h2 className="text-3xl font-extrabold tracking-tight">Achivement Center</h2>
          <p className={`text-sm mt-1 font-medium ${subTextClass}`}>
            View all available achivements and their current status.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button
            onClick={generateReport}
            className="bg-blue-600 hover:bg-blue-500 text-white px-5 py-2.5 rounded-xl font-bold transition-colors"
          >
            Get Report
          </button>

          <button
            onClick={openCreatePage}
            className="bg-green-600 hover:bg-green-500 text-white px-5 py-2.5 rounded-xl font-bold transition-colors flex items-center gap-2"
          >
            <Plus size={18} />
            New Achivement
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
        <div className={`p-5 rounded-2xl border ${panelClass}`}>
          <div className="flex items-center justify-between">
            <div>
              <p className={`text-xs font-bold uppercase tracking-wider ${subTextClass}`}>Total</p>
              <h3 className="text-3xl font-black">{total}</h3>
            </div>
            <div className="p-3 rounded-xl bg-amber-500/10 text-amber-500">
              <Trophy size={22} />
            </div>
          </div>
        </div>

        <div className={`p-5 rounded-2xl border ${panelClass}`}>
          <div className="flex items-center justify-between">
            <div>
              <p className={`text-xs font-bold uppercase tracking-wider ${subTextClass}`}>Active</p>
              <h3 className="text-3xl font-black">{activeCount}</h3>
            </div>
            <div className="p-3 rounded-xl bg-green-500/10 text-green-500">
              <BadgeCheck size={22} />
            </div>
          </div>
        </div>

        <div className={`p-5 rounded-2xl border ${panelClass}`}>
          <div className="flex items-center justify-between">
            <div>
              <p className={`text-xs font-bold uppercase tracking-wider ${subTextClass}`}>Inactive</p>
              <h3 className="text-3xl font-black">{inactiveCount}</h3>
            </div>
            <div className="p-3 rounded-xl bg-red-500/10 text-red-500">
              <BadgeX size={22} />
            </div>
          </div>
        </div>
      </div>

      <div className={`rounded-2xl border overflow-hidden ${panelClass}`}>
        <div className={`p-4 border-b ${isDarkMode ? "border-gray-700 bg-gray-900/40" : "border-gray-200 bg-gray-50/80"}`}>
          <div className="flex flex-col md:flex-row gap-3">
            <div className={`flex-1 flex items-center px-4 py-2.5 rounded-xl border ${isDarkMode ? "bg-gray-900 border-gray-600" : "bg-white border-gray-300"}`}>
              <Search size={18} className={isDarkMode ? "text-gray-500" : "text-gray-400"} />
              <input
                type="text"
                placeholder="Search achivements..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className={`bg-transparent border-none outline-none ml-3 w-full text-sm font-semibold ${isDarkMode ? "text-white placeholder-gray-500" : "text-gray-700 placeholder-gray-400"}`}
              />
            </div>

            <div className="flex items-center gap-3">
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                className={`px-3 py-2.5 rounded-xl border text-sm font-semibold outline-none ${isDarkMode ? "bg-gray-900 border-gray-600 text-white" : "bg-white border-gray-300 text-gray-700"}`}
              >
                <option value="createdAt">Created Date</option>
                <option value="name">Name</option>
                <option value="code">Code</option>
                <option value="achivementId">Achivement ID</option>
                <option value="status">Status</option>
              </select>

              <button
                type="button"
                onClick={() =>
                  setSortDirection((prev) => (prev === "asc" ? "desc" : "asc"))
                }
                className={`px-3 py-2.5 rounded-xl border text-sm font-semibold flex items-center gap-2 ${isDarkMode ? "bg-gray-900 border-gray-600 text-white" : "bg-white border-gray-300 text-gray-700"}`}
              >
                <ArrowUpDown size={16} />
                {sortDirection === "asc" ? "Ascending" : "Descending"}
              </button>
            </div>
          </div>
        </div>

        {isLoading ? (
          <div className={`p-12 text-center font-semibold ${subTextClass}`}>Loading achivements...</div>
        ) : sortedAchivements.length === 0 ? (
          <div className={`p-12 text-center ${subTextClass}`}>
            <Sparkles className="mx-auto mb-3 opacity-60" size={28} />
            No achivements found.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full">
              <thead className={isDarkMode ? "bg-gray-900/50" : "bg-gray-50"}>
                <tr className={`text-left text-xs uppercase tracking-wider ${subTextClass}`}>
                  <th className="px-5 py-3 font-bold">Achivement ID</th>
                  <th className="px-5 py-3 font-bold">Code</th>
                  <th className="px-5 py-3 font-bold">Name</th>
                  <th className="px-5 py-3 font-bold">Description</th>
                  <th className="px-5 py-3 font-bold">Image</th>
                  <th className="px-5 py-3 font-bold">Is Active</th>
                  <th className="px-5 py-3 font-bold">Created At</th>
                  <th className="px-5 py-3 font-bold">Updated At</th>
                  <th className="px-5 py-3 font-bold">Actions</th>
                </tr>
              </thead>
              <tbody>
                {sortedAchivements.map((a) => (
                  (() => {
                    const identifier = getAchivementIdentifier(a);
                    const fallbackUrl = getResolvedAchivementImageUrl(a);
                    const previewUrl = imagePreviewById[identifier] || fallbackUrl;
                    return (
                  <tr
                    key={a._id || a.achivementId || a.code}
                    className={`border-t ${isDarkMode ? "border-gray-700 hover:bg-gray-700/40" : "border-gray-100 hover:bg-gray-50"}`}
                  >
                    <td className="px-5 py-3 text-sm font-bold">{a.achivementId || "-"}</td>
                    <td className="px-5 py-3 text-sm font-semibold">{a.code || "-"}</td>
                    <td className="px-5 py-3 text-sm font-semibold">{a.name || "-"}</td>
                    <td className={`px-5 py-3 text-sm ${subTextClass}`}>{a.description || "-"}</td>
                    <td className="px-5 py-3">
                      {previewUrl ? (
                        <div className="flex items-center gap-3">
                          <img
                            src={previewUrl}
                            alt={`${a.name || "Achievement"} icon`}
                            className="h-12 w-12 rounded-xl object-cover border border-gray-300"
                            onError={() => {
                              if (!identifier) return;
                              setImagePreviewById((prev) => ({ ...prev, [identifier]: "" }));
                            }}
                          />
                          {isLoading ? null : null}
                        </div>
                      ) : (
                        <div className="flex flex-col gap-1">
                          <div
                            className={`h-12 w-12 rounded-xl flex items-center justify-center text-xs font-extrabold border ${
                              isDarkMode
                                ? "border-gray-600 bg-gray-700 text-green-300"
                                : "border-green-200 bg-green-50 text-green-700"
                            }`}
                          >
                            {getAchivementInitials(a)}
                          </div>
                          <span className={`text-[11px] font-medium ${subTextClass}`}>
                            No image returned by backend
                          </span>
                        </div>
                      )}
                    </td>
                    <td className="px-5 py-3">
                      <span
                        className={`inline-flex items-center rounded-full px-3 py-1 text-xs font-bold ${
                          a.isActive
                            ? isDarkMode
                              ? "bg-green-900/40 text-green-400"
                              : "bg-green-100 text-green-700"
                            : isDarkMode
                            ? "bg-red-900/40 text-red-400"
                            : "bg-red-100 text-red-700"
                        }`}
                      >
                        {a.isActive ? "Active" : "Inactive"}
                      </span>
                    </td>
                    <td className={`px-5 py-3 text-sm ${subTextClass}`}>{formatDate(a.createdAt)}</td>
                    <td className={`px-5 py-3 text-sm ${subTextClass}`}>{formatDate(a.updatedAt)}</td>
                    <td className="px-5 py-3">
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => openUpdatePage(a)}
                          title="Update"
                          className={`inline-flex items-center justify-center px-2.5 py-2 rounded-lg text-xs font-bold ${isDarkMode ? "bg-blue-900/40 text-blue-300 hover:bg-blue-900/60" : "bg-blue-100 text-blue-700 hover:bg-blue-200"}`}
                        >
                          <Pencil size={12} />
                        </button>

                        <button
                          type="button"
                          onClick={() => openDeleteDialog(a)}
                          disabled={isDeletingId === getAchivementIdentifier(a)}
                          title="Delete"
                          className={`inline-flex items-center justify-center px-2.5 py-2 rounded-lg text-xs font-bold disabled:opacity-60 ${isDarkMode ? "bg-red-900/40 text-red-300 hover:bg-red-900/60" : "bg-red-100 text-red-700 hover:bg-red-200"}`}
                        >
                          <Trash2 size={12} />
                        </button>
                      </div>
                    </td>
                  </tr>
                    );
                  })()
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <ConfirmationDialog
        isOpen={isDeleteDialogOpen}
        onClose={closeDeleteDialog}
        onConfirm={() => handleDeleteAchivement(achivementToDelete)}
        title="Delete Achivement"
        message={`Are you sure you want to delete ${achivementToDelete?.name || "this achivement"}? This action cannot be undone.`}
        confirmText="Delete"
        cancelText="Cancel"
        type="danger"
        isDarkMode={isDarkMode}
      />
    </div>
  );
}
