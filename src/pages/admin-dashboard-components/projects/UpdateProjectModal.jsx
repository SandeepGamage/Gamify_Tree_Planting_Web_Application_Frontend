import React, { useEffect, useState } from "react";
import { X } from "lucide-react";
import { toast } from "react-toastify";

const initialForm = {
  projectName: "",
  location: "",
  type: "Reforestation",
  description: "",
  goalTrees: "",
  fundingGoal: "",
  treesPlanted: "",
  currentFunding: "",
  startDate: "",
  endDate: "",
};

export default function UpdateProjectModal({
  isOpen,
  isDarkMode,
  projectTypes,
  saving,
  project,
  onClose,
  onSubmit,
}) {
  const [formData, setFormData] = useState(initialForm);
  const [errors, setErrors] = useState({
    endDate: "",
  });

  useEffect(() => {
    if (!project) return;

    setFormData({
      projectName: project.projectName || "",
      location: project.location || "",
      type: project.type || "Reforestation",
      description: project.description || "",
      goalTrees: project.goalTrees ?? "",
      fundingGoal: project.fundingGoal ?? "",
      treesPlanted: project.treesPlanted ?? "",
      currentFunding: project.currentFunding ?? "",
      startDate: project.startDate ? project.startDate.slice(0, 10) : "",
      endDate: project.endDate ? project.endDate.slice(0, 10) : "",
    });
  }, [project]);

  if (!isOpen || !project) return null;

  const inputClasses = `w-full px-4 py-3 rounded-xl border-2 outline-none transition-all text-sm font-semibold ${
    isDarkMode
      ? "bg-gray-900 border-gray-700 focus:border-green-500 text-white placeholder-gray-500"
      : "bg-gray-50 border-gray-200 focus:border-green-500 text-gray-800 placeholder-gray-400"
  }`;

  const labelClasses = `block text-xs font-extrabold mb-2 uppercase tracking-wider ${
    isDarkMode ? "text-gray-400" : "text-gray-600"
  }`;

  const cardBg = isDarkMode
    ? "bg-gray-800 border-gray-700 text-white"
    : "bg-white border-gray-200 text-gray-800";

  const muted = isDarkMode ? "text-gray-400" : "text-gray-500";

  const errorTextClass = `mt-1 text-xs font-semibold ${
    isDarkMode ? "text-red-400" : "text-red-600"
  }`;

  const validateForm = () => {
    const nextErrors = {
      endDate: "",
    };

    if (
      formData.startDate &&
      formData.endDate &&
      new Date(formData.endDate) < new Date(formData.startDate)
    ) {
      nextErrors.endDate = "End date cannot be before the start date.";
    }

    setErrors(nextErrors);
    return !nextErrors.endDate;
  };

  const handleSave = async (e) => {
    e.preventDefault();

    if (!validateForm()) {
      return;
    }

    if (
      !formData.projectName ||
      !formData.location ||
      !formData.type ||
      !formData.goalTrees ||
      !formData.fundingGoal
    ) {
      toast.error("Please fill all required fields");
      return;
    }

    const payload = {
      ...formData,
      goalTrees: Number(formData.goalTrees),
      fundingGoal: Number(formData.fundingGoal),
      treesPlanted: Number(formData.treesPlanted),
      currentFunding: Number(formData.currentFunding),
    };

    if (!payload.description) delete payload.description;
    if (formData.treesPlanted === "") delete payload.treesPlanted;
    if (formData.currentFunding === "") delete payload.currentFunding;
    if (!payload.startDate) delete payload.startDate;
    if (!payload.endDate) delete payload.endDate;

    await onSubmit(project.projectId, payload);
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
      <div className={`w-full max-w-3xl rounded-3xl border shadow-2xl ${cardBg}`}>
        <div
          className={`px-6 py-5 border-b flex items-center justify-between ${
            isDarkMode ? "border-gray-700" : "border-gray-200"
          }`}
        >
          <div>
            <h3 className="text-2xl font-black">Update Project</h3>
            <p className={`text-sm mt-1 ${muted}`}>Edit the selected project details.</p>
          </div>
          <button
            onClick={onClose}
            className={`p-2 rounded-xl ${isDarkMode ? "hover:bg-gray-700" : "hover:bg-gray-100"}`}
          >
            <X size={20} />
          </button>
        </div>

        <form onSubmit={handleSave} className="p-6 space-y-5">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div>
              <label className={labelClasses}>Project Name *</label>
              <input
                className={inputClasses}
                value={formData.projectName}
                onChange={(e) =>
                  setFormData((prev) => ({ ...prev, projectName: e.target.value }))
                }
                placeholder="Enter project name"
              />
            </div>

            <div>
              <label className={labelClasses}>Location *</label>
              <input
                className={inputClasses}
                value={formData.location}
                onChange={(e) =>
                  setFormData((prev) => ({ ...prev, location: e.target.value }))
                }
                placeholder="Enter location"
              />
            </div>

            <div>
              <label className={labelClasses}>Type *</label>
              <select
                className={inputClasses}
                value={formData.type}
                onChange={(e) => setFormData((prev) => ({ ...prev, type: e.target.value }))}
              >
                {projectTypes.map((type) => (
                  <option key={type} value={type}>
                    {type}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className={labelClasses}>Goal Trees *</label>
              <input
                type="number"
                min="1"
                className={inputClasses}
                value={formData.goalTrees}
                onChange={(e) =>
                  setFormData((prev) => ({ ...prev, goalTrees: e.target.value }))
                }
                placeholder="Enter goal"
              />
            </div>

            <div>
              <label className={labelClasses}>Funding Goal *</label>
              <input
                type="number"
                min="0"
                className={inputClasses}
                value={formData.fundingGoal}
                onChange={(e) =>
                  setFormData((prev) => ({ ...prev, fundingGoal: e.target.value }))
                }
                placeholder="Enter funding goal"
              />
            </div>

            <div>
              <label className={labelClasses}>Trees Planted</label>
              <input
                type="number"
                min="0"
                className={inputClasses}
                value={formData.treesPlanted}
                onChange={(e) =>
                  setFormData((prev) => ({ ...prev, treesPlanted: e.target.value }))
                }
                placeholder="Enter planted trees count"
              />
            </div>

            <div>
              <label className={labelClasses}>Current Funding</label>
              <input
                type="number"
                min="0"
                className={inputClasses}
                value={formData.currentFunding}
                onChange={(e) =>
                  setFormData((prev) => ({ ...prev, currentFunding: e.target.value }))
                }
                placeholder="Enter current funding"
              />
            </div>

            <div>
              <label className={labelClasses}>Start Date</label>
              <input
                type="date"
                className={inputClasses}
                value={formData.startDate}
                onChange={(e) => {
                  const value = e.target.value;
                  setFormData((prev) => ({ ...prev, startDate: value }));

                  if (
                    formData.endDate &&
                    value &&
                    new Date(formData.endDate) < new Date(value)
                  ) {
                    setErrors((prev) => ({
                      ...prev,
                      endDate: "End date cannot be before the start date.",
                    }));
                    return;
                  }

                  if (errors.endDate) {
                    setErrors((prev) => ({ ...prev, endDate: "" }));
                  }
                }}
              />
            </div>

            <div className="md:col-span-2">
              <label className={labelClasses}>End Date</label>
              <input
                type="date"
                className={inputClasses}
                value={formData.endDate}
                min={formData.startDate || undefined}
                onChange={(e) => {
                  const value = e.target.value;
                  setFormData((prev) => ({ ...prev, endDate: value }));
                  if (
                    value &&
                    formData.startDate &&
                    new Date(value) < new Date(formData.startDate)
                  ) {
                    setErrors((prev) => ({
                      ...prev,
                      endDate: "End date cannot be before the start date.",
                    }));
                    return;
                  }
                  if (errors.endDate) {
                    setErrors((prev) => ({ ...prev, endDate: "" }));
                  }
                }}
              />
              {errors.endDate && <p className={errorTextClass}>{errors.endDate}</p>}
            </div>

            <div className="md:col-span-2">
              <label className={labelClasses}>Description</label>
              <textarea
                rows="5"
                className={`${inputClasses} resize-none`}
                value={formData.description}
                onChange={(e) =>
                  setFormData((prev) => ({ ...prev, description: e.target.value }))
                }
                placeholder="Write project description"
              />
            </div>
          </div>

          <div className="flex justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              className={`px-5 py-3 rounded-xl font-bold border ${
                isDarkMode
                  ? "border-gray-700 bg-gray-900 hover:bg-gray-700 text-gray-300"
                  : "border-gray-200 bg-gray-50 hover:bg-gray-100 text-gray-700"
              }`}
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="px-5 py-3 rounded-xl font-bold text-white bg-linear-to-r from-green-600 to-green-500 hover:from-green-500 hover:to-green-400 shadow-lg disabled:opacity-70"
            >
              {saving ? "Saving..." : "Update Project"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
