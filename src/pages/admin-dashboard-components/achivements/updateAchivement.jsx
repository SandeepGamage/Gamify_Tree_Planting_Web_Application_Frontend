import React, { useEffect, useState } from "react";
import axios from "axios";
import { toast } from "react-toastify";
import { Camera } from "lucide-react";

export default function UpdateAchivement({ isDarkMode, onBack, onSuccess, initialData }) {
	const CODE_PATTERN = /^[A-Z0-9_]{3,40}$/;
	const ALLOWED_IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp", "image/gif"];
	const MAX_IMAGE_SIZE_BYTES = 5 * 1024 * 1024;
	const NAME_MAX_LENGTH = 80;
	const DESCRIPTION_MAX_LENGTH = 500;

	const [isUpdating, setIsUpdating] = useState(false);
	const [fieldErrors, setFieldErrors] = useState({});
	const [form, setForm] = useState({
		code: "",
		name: "",
		description: "",
		iconFile: null,
		isActive: true,
	});
	const [existingIconUrl, setExistingIconUrl] = useState("");
	const [iconPreviewUrl, setIconPreviewUrl] = useState("");

	const getAchivementImageUrl = (a) =>
		a?.iconUrl || a?.imageUrl || a?.image || a?.icon || a?.imagePath || "";

	useEffect(() => {
		setForm({
			code: initialData?.code || "",
			name: initialData?.name || "",
			description: initialData?.description || "",
			iconFile: null,
			isActive: !!initialData?.isActive,
		});
		setFieldErrors({});
		setExistingIconUrl(getAchivementImageUrl(initialData));
		setIconPreviewUrl("");
	}, [initialData]);

	useEffect(() => {
		return () => {
			if (iconPreviewUrl) URL.revokeObjectURL(iconPreviewUrl);
		};
	}, [iconPreviewUrl]);

	const subTextClass = isDarkMode ? "text-gray-400" : "text-gray-500";
	const panelClass = isDarkMode
		? "bg-gray-800 border-gray-700 text-white"
		: "bg-white border-gray-200 text-gray-800";
	const previewName = form.name.trim() || "Achievement Name";
	const previewCode = form.code.trim() || "ACH_CODE";
	const previewDescription =
		form.description.trim() || "A short description of this achievement will appear here.";
	const previewInitials = (form.name.trim() || form.code.trim() || "AC")
		.split(/\s+/)
		.filter(Boolean)
		.slice(0, 2)
		.map((part) => part[0])
		.join("")
		.toUpperCase();

	const handleChange = (key, value) => {
		setForm((prev) => ({ ...prev, [key]: value }));
		setFieldErrors((prev) => ({ ...prev, [key]: "" }));
	};

	const validateImageFile = (file) => {
		if (!file) return null;
		if (!ALLOWED_IMAGE_TYPES.includes(file.type)) {
			return "Only JPG, PNG, WEBP, or GIF images are allowed";
		}
		if (file.size > MAX_IMAGE_SIZE_BYTES) {
			return "Image size must be less than 5MB";
		}
		return null;
	};

	const handleFileChange = (file) => {
		const selected = file || null;
		const imageValidation = validateImageFile(selected);
		if (imageValidation) {
			setFieldErrors((prev) => ({ ...prev, iconFile: imageValidation }));
			toast.warning(imageValidation);
			return;
		}

		if (iconPreviewUrl) URL.revokeObjectURL(iconPreviewUrl);
		setForm((prev) => ({ ...prev, iconFile: selected }));
		setFieldErrors((prev) => ({ ...prev, iconFile: "" }));
		setIconPreviewUrl(selected ? URL.createObjectURL(selected) : "");
	};

	const validateForm = () => {
		const code = form.code.trim();
		const name = form.name.trim();
		const description = form.description.trim();
		const errors = {};

		if (!code) {
			errors.code = "Achievement code is required";
		} else if (!CODE_PATTERN.test(code)) {
			errors.code = "Code must be 3-40 chars and use only uppercase letters, numbers, and underscores";
		}

		if (!name) {
			errors.name = "Achievement name is required";
		} else if (name.length < 3) {
			errors.name = "Name must be at least 3 characters";
		} else if (name.length > NAME_MAX_LENGTH) {
			errors.name = `Name cannot exceed ${NAME_MAX_LENGTH} characters`;
		}

		if (description.length > DESCRIPTION_MAX_LENGTH) {
			errors.description = `Description cannot exceed ${DESCRIPTION_MAX_LENGTH} characters`;
		}

		const imageError = validateImageFile(form.iconFile);
		if (imageError) {
			errors.iconFile = imageError;
		}

		return errors;
	};

	const getAchivementIdentifier = (a) => a?.achivementId || a?._id || a?.code;

	const handleSubmit = async (e) => {
		e.preventDefault();

		const identifier = getAchivementIdentifier(initialData);
		if (!identifier) {
			toast.error("Unable to identify achivement for update");
			return;
		}

		const validationErrors = validateForm();
		if (Object.keys(validationErrors).length > 0) {
			setFieldErrors(validationErrors);
			toast.warning(Object.values(validationErrors)[0]);
			return;
		}

		setFieldErrors({});

		try {
			setIsUpdating(true);
			const token = localStorage.getItem("token");
			const payload = new FormData();
			payload.append("code", form.code.trim());
			payload.append("name", form.name.trim());
			payload.append("description", form.description.trim());
			payload.append("isActive", String(form.isActive));
			if (form.iconFile) {
				payload.append("image", form.iconFile);
			}

			await axios.put(
				`${import.meta.env.VITE_BACKEND_URL}/api/achivements/${identifier}`,
				payload,
				{
					headers: {
						Authorization: `Bearer ${token}`,
					},
				}
			);

			toast.success("Achivement updated successfully");
			onSuccess?.();
		} catch (error) {
			console.error("Error updating achivement:", error);
			toast.error(error?.response?.data?.message || "Failed to update achivement");
		} finally {
			setIsUpdating(false);
		}
	};

	return (
		<div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
			<form
				onSubmit={handleSubmit}
				noValidate
				className={`lg:col-span-2 rounded-2xl border p-5 space-y-4 ${panelClass}`}
			>
				<h3 className="text-xl font-extrabold tracking-tight">Update Details...</h3>

				<div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
					<div className="space-y-4">
						<div>
							<label className={`block text-xs font-bold uppercase mb-2 ${subTextClass}`}>Code</label>
							<input
								type="text"
								value={form.code}
								onChange={(e) => handleChange("code", e.target.value)}
								maxLength={40}
								aria-invalid={Boolean(fieldErrors.code)}
								className={`w-full px-3 py-2.5 rounded-xl border text-sm font-semibold outline-none ${isDarkMode ? "bg-gray-900 border-gray-600 text-white" : "bg-white border-gray-300 text-gray-700"}`}
							/>
							{fieldErrors.code && (
								<p className="mt-1 text-xs font-semibold text-red-500">{fieldErrors.code}</p>
							)}
						</div>

						<div>
							<label className={`block text-xs font-bold uppercase mb-2 ${subTextClass}`}>Name</label>
							<input
								type="text"
								value={form.name}
								onChange={(e) => handleChange("name", e.target.value)}
								maxLength={80}
								aria-invalid={Boolean(fieldErrors.name)}
								className={`w-full px-3 py-2.5 rounded-xl border text-sm font-semibold outline-none ${isDarkMode ? "bg-gray-900 border-gray-600 text-white" : "bg-white border-gray-300 text-gray-700"}`}
							/>
							{fieldErrors.name && (
								<p className="mt-1 text-xs font-semibold text-red-500">{fieldErrors.name}</p>
							)}
						</div>

						<div>
							<label className={`block text-xs font-bold uppercase mb-2 ${subTextClass}`}>Description</label>
							<textarea
								value={form.description}
								onChange={(e) => handleChange("description", e.target.value)}
								rows={7}
								maxLength={500}
								aria-invalid={Boolean(fieldErrors.description)}
								className={`w-full px-3 py-2.5 rounded-xl border text-sm font-semibold outline-none resize-none ${isDarkMode ? "bg-gray-900 border-gray-600 text-white" : "bg-white border-gray-300 text-gray-700"}`}
							/>
							{fieldErrors.description && (
								<p className="mt-1 text-xs font-semibold text-red-500">{fieldErrors.description}</p>
							)}
						</div>
					</div>

					<div className="space-y-4">
						<div>
						<label className={`block text-xs font-bold uppercase mb-2 ${subTextClass}`}>
							Achievement Image
						</label>
						<input
							id="update-achivement-image"
							type="file"
							accept="image/jpeg,image/png,image/webp,image/gif"
							onChange={(e) => handleFileChange(e.target.files?.[0])}
							className="hidden"
						/>

						<label
							htmlFor="update-achivement-image"
							className={`w-full min-h-[210px] rounded-3xl border-2 border-dashed flex flex-col items-center justify-center text-center px-5 py-6 cursor-pointer transition-colors ${
								isDarkMode
									? "border-gray-600 bg-gray-900/40 hover:border-green-500 hover:bg-gray-900"
									: "border-gray-300 bg-gray-50 hover:border-green-500 hover:bg-white"
							}`}
						>
							{(iconPreviewUrl || existingIconUrl) ? (
								<>
									<img
										src={iconPreviewUrl || existingIconUrl}
										alt="Selected achievement preview"
										className="h-28 w-28 rounded-2xl object-cover border border-gray-300"
									/>
									<p className={`font-extrabold text-xl mt-4 ${isDarkMode ? "text-gray-200" : "text-gray-700"}`}>
										Change Photo
									</p>
									<p className={`text-sm mt-1 ${subTextClass}`}>
										Click to upload and replace the current image.
									</p>
								</>
							) : (
								<>
									<div className={`h-20 w-20 rounded-2xl border flex items-center justify-center ${isDarkMode ? "bg-gray-800 border-gray-700" : "bg-white border-gray-200"}`}>
										<Camera className="text-green-500" size={34} />
									</div>
									<p className={`font-extrabold text-xl mt-5 ${isDarkMode ? "text-gray-200" : "text-gray-700"}`}>
										Upload Photo
									</p>
									<p className={`text-sm mt-1 ${subTextClass}`}>
										Clear image helps users recognize the badge quickly.
									</p>
								</>
							)}
						</label>

						<p className={`text-xs mt-2 ${subTextClass}`}>
							{form.iconFile
								? `Selected: ${form.iconFile.name}`
								: existingIconUrl
								? "Leave as-is to keep current image, or upload a new one"
								: "JPG, PNG, WEBP, GIF up to 5MB"}
						</p>
						{fieldErrors.iconFile && (
							<p className="mt-1 text-xs font-semibold text-red-500">{fieldErrors.iconFile}</p>
						)}
						</div>

						<div>
							<label className={`block text-xs font-bold uppercase mb-2 ${subTextClass}`}>Status</label>
						<label className="inline-flex items-center gap-3 cursor-pointer select-none">
							<input
								type="checkbox"
								checked={form.isActive}
								onChange={(e) => handleChange("isActive", e.target.checked)}
								className="sr-only"
							/>
							<span
								className={`relative h-6 w-11 rounded-full transition-colors duration-200 ${
									form.isActive
										? "bg-green-500"
										: isDarkMode
										? "bg-gray-700"
										: "bg-gray-300"
								}`}
							>
								<span
									className={`absolute top-0.5 left-0.5 h-5 w-5 rounded-full bg-white shadow-md transition-transform duration-200 ${
										form.isActive ? "translate-x-5" : "translate-x-0"
									}`}
								/>
							</span>
							<span className={`text-sm font-semibold ${subTextClass}`}>
								Status: {form.isActive ? "Active" : "Inactive"}
							</span>
						</label>
						</div>
					</div>
				</div>

				<div className="flex gap-3 pt-1">
					<button
						type="submit"
						disabled={isUpdating}
						className="bg-green-600 hover:bg-green-500 disabled:opacity-60 text-white px-5 py-2.5 rounded-xl font-bold transition-colors"
					>
						{isUpdating ? "Updating..." : "Update Achivement"}
					</button>
					<button
						type="button"
						onClick={onBack}
						className={`px-5 py-2.5 rounded-xl font-bold border transition-colors ${isDarkMode ? "border-gray-600 text-gray-300 hover:bg-gray-700" : "border-gray-300 text-gray-700 hover:bg-gray-100"}`}
					>
						Cancel
					</button>
				</div>
			</form>

			<div className={`rounded-2xl border p-4 ${isDarkMode ? "border-gray-700 bg-gray-900/60 text-white" : "border-gray-200 bg-gray-50 text-gray-800"}`}>
				<p className={`text-xs font-bold uppercase tracking-wide mb-3 ${subTextClass}`}>Live Badge Preview</p>
				<div className={`rounded-2xl border p-4 ${isDarkMode ? "border-gray-600 bg-gray-800" : "border-gray-200 bg-white"}`}>
					<div className="flex flex-col items-center text-center">
						{(iconPreviewUrl || existingIconUrl) ? (
							<img
								src={iconPreviewUrl || existingIconUrl}
								alt="Achievement icon preview"
								className="h-14 w-14 rounded-xl object-cover border border-gray-300"
							/>
						) : (
							<div className={`h-14 w-14 rounded-xl flex items-center justify-center text-sm font-extrabold border ${isDarkMode ? "border-gray-600 bg-gray-700 text-green-300" : "border-green-200 bg-green-50 text-green-700"}`}>
								{previewInitials}
							</div>
						)}
						<p className="font-extrabold text-base leading-tight break-words mt-3">{previewName}</p>
						<p className={`text-xs font-semibold mt-1 ${subTextClass}`}>{previewCode}</p>
					</div>

					<p className={`text-sm mt-3 leading-relaxed text-center ${isDarkMode ? "text-gray-300" : "text-gray-600"}`}>
						{previewDescription}
					</p>

					<div className="mt-4 flex items-center justify-between">
						<span className={`text-[11px] font-bold uppercase tracking-wide ${subTextClass}`}>Status</span>
						<span className={`text-xs font-bold px-2.5 py-1 rounded-full ${form.isActive ? "bg-green-100 text-green-700" : isDarkMode ? "bg-gray-700 text-gray-300" : "bg-gray-100 text-gray-600"}`}>
							{form.isActive ? "Active" : "Inactive"}
						</span>
					</div>
				</div>

				<div className={`mt-4 rounded-2xl border p-3 ${isDarkMode ? "border-gray-700 bg-gray-800/70" : "border-gray-200 bg-white"}`}>
					<p className={`text-[11px] font-bold uppercase tracking-wide mb-2 ${subTextClass}`}>How Live Preview Works</p>
					<p className={`text-sm leading-relaxed ${isDarkMode ? "text-gray-300" : "text-gray-600"}`}>
						This badge updates instantly as you type. Name and code appear under the icon, description appears below,
						and the status pill changes when you toggle active or inactive.
					</p>
				</div>
			</div>
		</div>
	);
}
