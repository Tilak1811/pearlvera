'use client';

import { useRef, useState } from 'react';
import Image from 'next/image';
import {
    ref,
    uploadBytesResumable,
    getDownloadURL,
} from 'firebase/storage';
import {
    Upload,
    ImagePlus,
    X,
    Loader2,
    AlertCircle,
    Link2,
} from 'lucide-react';

import { storage } from '@/lib/firebase';

const MAX_FILE_SIZE_BYTES = 5 * 1024 * 1024; // 5 MB
const ALLOWED_IMAGE_TYPES = new Set([
    'image/jpeg',
    'image/png',
    'image/webp',
    'image/avif',
]);

type ProductImageUploaderProps = {
    productSlug: string;
    mainImage: string;
    additionalImages: string;
    onMainImageChange: (value: string) => void;
    onAdditionalImagesChange: (value: string) => void;
    onUploadingChange?: (isUploading: boolean) => void;
};

function sanitizeFilename(filename: string): string {
    const dotIndex = filename.lastIndexOf('.');
    const base = dotIndex > 0 ? filename.slice(0, dotIndex) : filename;
    const ext = dotIndex > 0 ? filename.slice(dotIndex + 1) : 'jpg';

    const safeBase = base
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-+|-+$/g, '') || 'image';

    const safeExt = ext
        .toLowerCase()
        .replace(/[^a-z0-9]/g, '') || 'jpg';

    return `${safeBase}.${safeExt}`;
}

function sanitizeFolder(slug: string): string {
    return (
        slug
            .normalize('NFD')
            .replace(/[\u0300-\u036f]/g, '')
            .toLowerCase()
            .replace(/[^a-z0-9]+/g, '-')
            .replace(/^-+|-+$/g, '') || 'unsorted'
    );
}

function normalizePreviewSrc(raw: string): string {
    const trimmed = raw.trim();
    if (!trimmed) return '';
    if (/^https?:\/\//i.test(trimmed)) return trimmed;
    return `/${trimmed.replace(/\\/g, '/').replace(/^\/+/, '')}`;
}

function parseAdditionalImages(raw: string): string[] {
    return raw
        .split(',')
        .map((item) => item.trim())
        .filter(Boolean);
}

function uploadFileToStorage(
    file: File,
    productSlug: string,
    onProgress: (pct: number) => void
): Promise<string> {
    const folder = sanitizeFolder(productSlug);
    const safeName = sanitizeFilename(file.name);
    const storagePath = `products/${folder}/${Date.now()}-${safeName}`;
    const storageRef = ref(storage, storagePath);
    const uploadTask = uploadBytesResumable(storageRef, file, {
        contentType: file.type,
    });

    return new Promise((resolve, reject) => {
        uploadTask.on(
            'state_changed',
            (snapshot) => {
                const pct = snapshot.totalBytes
                    ? Math.round(
                          (snapshot.bytesTransferred / snapshot.totalBytes) * 100
                      )
                    : 0;
                onProgress(pct);
            },
            (uploadError) => reject(uploadError),
            async () => {
                try {
                    const downloadUrl = await getDownloadURL(uploadTask.snapshot.ref);
                    resolve(downloadUrl);
                } catch (urlError) {
                    reject(urlError);
                }
            }
        );
    });
}

function validateImageFile(file: File): string | null {
    if (!ALLOWED_IMAGE_TYPES.has(file.type)) {
        return `"${file.name}" is not a supported image format. Use JPG, PNG, WebP, or AVIF.`;
    }
    if (file.size > MAX_FILE_SIZE_BYTES) {
        return `"${file.name}" exceeds the 5 MB limit.`;
    }
    return null;
}

export default function ProductImageUploader({
    productSlug,
    mainImage,
    additionalImages,
    onMainImageChange,
    onAdditionalImagesChange,
    onUploadingChange,
}: ProductImageUploaderProps) {
    const mainInputRef = useRef<HTMLInputElement | null>(null);
    const additionalInputRef = useRef<HTMLInputElement | null>(null);

    const [uploadingMain, setUploadingMain] = useState(false);
    const [mainProgress, setMainProgress] = useState(0);
    const [uploadingAdditional, setUploadingAdditional] = useState(false);
    const [additionalProgress, setAdditionalProgress] = useState(0);
    const [draggingMain, setDraggingMain] = useState(false);
    const [draggingAdditional, setDraggingAdditional] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [showManualPaths, setShowManualPaths] = useState(false);

    const extraList = parseAdditionalImages(additionalImages);

    function notifyUploading(nextMain: boolean, nextAdditional: boolean) {
        onUploadingChange?.(nextMain || nextAdditional);
    }

    async function handleMainFiles(files: FileList | null) {
        const file = files?.[0];
        if (!file) return;

        setError(null);
        const validationError = validateImageFile(file);
        if (validationError) {
            setError(validationError);
            if (mainInputRef.current) mainInputRef.current.value = '';
            return;
        }

        try {
            setUploadingMain(true);
            setMainProgress(0);
            notifyUploading(true, uploadingAdditional);

            const url = await uploadFileToStorage(file, productSlug, setMainProgress);
            onMainImageChange(url);
        } catch (err) {
            console.error('Main image upload failed:', err);
            setError(
                'Upload failed. Please check your connection and Firebase Storage permissions, or paste an image path below.'
            );
        } finally {
            setUploadingMain(false);
            setMainProgress(0);
            notifyUploading(false, uploadingAdditional);
            if (mainInputRef.current) mainInputRef.current.value = '';
        }
    }

    async function handleAdditionalFiles(files: FileList | null) {
        if (!files || files.length === 0) return;

        setError(null);
        const selected = Array.from(files);
        for (const file of selected) {
            const validationError = validateImageFile(file);
            if (validationError) {
                setError(validationError);
                if (additionalInputRef.current) additionalInputRef.current.value = '';
                return;
            }
        }

        try {
            setUploadingAdditional(true);
            setAdditionalProgress(0);
            notifyUploading(uploadingMain, true);

            const uploadedUrls: string[] = [];
            for (let i = 0; i < selected.length; i++) {
                const file = selected[i];
                const url = await uploadFileToStorage(file, productSlug, (pct) => {
                    const overall = Math.round(
                        ((i + pct / 100) / selected.length) * 100
                    );
                    setAdditionalProgress(overall);
                });
                uploadedUrls.push(url);
            }

            const merged = Array.from(new Set([...extraList, ...uploadedUrls]));
            onAdditionalImagesChange(merged.join(', '));
        } catch (err) {
            console.error('Additional image upload failed:', err);
            setError(
                'One or more uploads failed. Please check your connection and Firebase Storage permissions.'
            );
        } finally {
            setUploadingAdditional(false);
            setAdditionalProgress(0);
            notifyUploading(uploadingMain, false);
            if (additionalInputRef.current) additionalInputRef.current.value = '';
        }
    }

    function removeAdditionalImage(urlToRemove: string) {
        const next = extraList.filter((item) => item !== urlToRemove);
        onAdditionalImagesChange(next.join(', '));
    }

    return (
        <div className="rounded-[28px] bg-white p-6 shadow-sm sm:p-8">
            <div className="flex flex-wrap items-start justify-between gap-4">
                <div>
                    <h2 className="text-2xl font-semibold text-stone-900">
                        Product Images
                    </h2>
                    <p className="mt-1 text-sm text-stone-500">
                        Click or drag images from your device (JPG, PNG, WebP, or AVIF, max 5 MB).
                    </p>
                </div>

                <button
                    type="button"
                    onClick={() => setShowManualPaths((prev) => !prev)}
                    className="inline-flex items-center gap-1.5 rounded-full border border-stone-200 px-3.5 py-2 text-xs font-medium text-stone-600 transition hover:border-stone-400 hover:text-stone-900"
                >
                    <Link2 size={14} />
                    {showManualPaths ? 'Hide URL / Path inputs' : 'Enter URL / Path manually'}
                </button>
            </div>

            {error && (
                <div
                    role="alert"
                    className="mt-5 flex items-start gap-2.5 rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
                >
                    <AlertCircle size={18} className="mt-0.5 shrink-0" />
                    <span>{error}</span>
                </div>
            )}

            <div className="mt-8 space-y-8">
                {/* Main Image Upload */}
                <div>
                    <label className="mb-2.5 block text-sm font-medium text-stone-800">
                        Main Image <span className="text-red-500">*</span>
                    </label>

                    <input
                        ref={mainInputRef}
                        type="file"
                        accept="image/jpeg,image/png,image/webp,image/avif"
                        className="hidden"
                        onChange={(e) => handleMainFiles(e.target.files)}
                    />

                    {mainImage.trim() ? (
                        <div className="rounded-2xl border border-stone-200 bg-[#FAF8F5] p-4">
                            <div className="relative h-64 w-full overflow-hidden rounded-xl bg-white">
                                <Image
                                    src={normalizePreviewSrc(mainImage)}
                                    alt="Main product preview"
                                    fill
                                    unoptimized
                                    sizes="(max-width: 768px) 100vw, 50vw"
                                    className="object-contain p-2"
                                />
                            </div>

                            <div className="mt-4 flex flex-wrap items-center gap-3">
                                <button
                                    type="button"
                                    disabled={uploadingMain}
                                    onClick={() => mainInputRef.current?.click()}
                                    className="inline-flex items-center gap-2 rounded-full border border-stone-300 bg-white px-4 py-2 text-xs font-medium text-stone-800 transition hover:border-stone-900 hover:bg-stone-900 hover:text-white disabled:opacity-50"
                                >
                                    {uploadingMain ? (
                                        <>
                                            <Loader2 size={14} className="animate-spin" />
                                            Uploading {mainProgress}%...
                                        </>
                                    ) : (
                                        <>
                                            <Upload size={14} />
                                            Replace Image
                                        </>
                                    )}
                                </button>

                                <button
                                    type="button"
                                    disabled={uploadingMain}
                                    onClick={() => onMainImageChange('')}
                                    className="inline-flex items-center gap-1.5 rounded-full border border-red-200 bg-white px-4 py-2 text-xs font-medium text-red-600 transition hover:bg-red-50 disabled:opacity-50"
                                >
                                    <X size={14} />
                                    Remove
                                </button>
                            </div>
                        </div>
                    ) : (
                        <button
                            type="button"
                            disabled={uploadingMain}
                            onClick={() => mainInputRef.current?.click()}
                            onDragOver={(e) => {
                                e.preventDefault();
                                setDraggingMain(true);
                            }}
                            onDragLeave={() => setDraggingMain(false)}
                            onDrop={(e) => {
                                e.preventDefault();
                                setDraggingMain(false);
                                handleMainFiles(e.dataTransfer.files);
                            }}
                            className={`flex w-full cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed px-6 py-12 text-center transition ${
                                draggingMain
                                    ? 'border-[#C5A880] bg-[#FAF4EC]'
                                    : 'border-stone-300 bg-[#FAF8F5]/70 hover:border-[#C5A880] hover:bg-[#FAF4EC]/60'
                            } disabled:cursor-wait disabled:opacity-70`}
                        >
                            {uploadingMain ? (
                                <>
                                    <Loader2 size={28} className="animate-spin text-[#8E6F4E]" />
                                    <p className="mt-3 text-sm font-medium text-stone-900">
                                        Uploading main image... {mainProgress}%
                                    </p>
                                    <div className="mt-3 h-1.5 w-48 overflow-hidden rounded-full bg-stone-200">
                                        <div
                                            className="h-full bg-[#C5A880] transition-all duration-150"
                                            style={{ width: `${mainProgress}%` }}
                                        />
                                    </div>
                                </>
                            ) : (
                                <>
                                    <span className="flex h-12 w-12 items-center justify-center rounded-full border border-[#C5A880]/50 bg-white text-[#8E6F4E] shadow-xs">
                                        <Upload size={20} />
                                    </span>
                                    <p className="mt-4 text-sm font-medium text-stone-900">
                                        Click to upload main product image
                                    </p>
                                    <p className="mt-1 text-xs text-stone-500">
                                        or drag and drop from your device
                                    </p>
                                </>
                            )}
                        </button>
                    )}

                    {showManualPaths && (
                        <input
                            type="text"
                            value={mainImage}
                            onChange={(e) => onMainImageChange(e.target.value)}
                            placeholder="/products/golden-pearl.jpg or https://..."
                            className="input mt-3"
                        />
                    )}
                </div>

                {/* Additional Images Upload */}
                <div>
                    <label className="mb-2.5 block text-sm font-medium text-stone-800">
                        Additional Images
                    </label>

                    <input
                        ref={additionalInputRef}
                        type="file"
                        multiple
                        accept="image/jpeg,image/png,image/webp,image/avif"
                        className="hidden"
                        onChange={(e) => handleAdditionalFiles(e.target.files)}
                    />

                    {extraList.length > 0 && (
                        <div className="mb-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
                            {extraList.map((imgUrl) => (
                                <div
                                    key={imgUrl}
                                    className="group relative aspect-square overflow-hidden rounded-2xl border border-stone-200 bg-[#FAF8F5]"
                                >
                                    <Image
                                        src={normalizePreviewSrc(imgUrl)}
                                        alt="Additional product preview"
                                        fill
                                        unoptimized
                                        sizes="(max-width: 640px) 50vw, 25vw"
                                        className="object-contain p-1.5"
                                    />
                                    <button
                                        type="button"
                                        onClick={() => removeAdditionalImage(imgUrl)}
                                        aria-label="Remove additional image"
                                        className="absolute right-2 top-2 flex h-7 w-7 items-center justify-center rounded-full bg-white/95 text-stone-700 shadow-sm transition hover:bg-red-50 hover:text-red-600"
                                    >
                                        <X size={14} />
                                    </button>
                                </div>
                            ))}
                        </div>
                    )}

                    <button
                        type="button"
                        disabled={uploadingAdditional}
                        onClick={() => additionalInputRef.current?.click()}
                        onDragOver={(e) => {
                            e.preventDefault();
                            setDraggingAdditional(true);
                        }}
                        onDragLeave={() => setDraggingAdditional(false)}
                        onDrop={(e) => {
                            e.preventDefault();
                            setDraggingAdditional(false);
                            handleAdditionalFiles(e.dataTransfer.files);
                        }}
                        className={`flex w-full cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed px-6 py-8 text-center transition ${
                            draggingAdditional
                                ? 'border-[#C5A880] bg-[#FAF4EC]'
                                : 'border-stone-300 bg-[#FAF8F5]/50 hover:border-[#C5A880] hover:bg-[#FAF4EC]/50'
                        } disabled:cursor-wait disabled:opacity-70`}
                    >
                        {uploadingAdditional ? (
                            <>
                                <Loader2 size={22} className="animate-spin text-[#8E6F4E]" />
                                <p className="mt-2.5 text-sm font-medium text-stone-900">
                                    Uploading images... {additionalProgress}%
                                </p>
                            </>
                        ) : (
                            <>
                                <ImagePlus size={20} className="text-[#8E6F4E]" />
                                <p className="mt-2 text-sm font-medium text-stone-800">
                                    Click to add gallery images
                                </p>
                                <p className="mt-0.5 text-xs text-stone-500">
                                    Select one or multiple images from your device
                                </p>
                            </>
                        )}
                    </button>

                    {showManualPaths && (
                        <input
                            type="text"
                            value={additionalImages}
                            onChange={(e) => onAdditionalImagesChange(e.target.value)}
                            placeholder="/products/golden-pearl-2.jpg, /products/golden-pearl-3.jpg"
                            className="input mt-3"
                        />
                    )}
                </div>
            </div>
        </div>
    );
}
