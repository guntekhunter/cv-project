"use client";

import Image from "next/image";
import dynamic from "next/dynamic";
import { Pencil, Download, Copy, Trash2, Loader2, Briefcase } from "lucide-react";

const EditableCvId = dynamic(
    () => import("../input/EditableCvId"),
    {
        ssr: false,
        loading: () => <p className="text-xs text-gray-400 h-5 w-24 bg-gray-100 animate-pulse rounded" />,
    }
);

interface CvCardProps {
    item: any;
    loadingIdAction?: number | null;
    onEdit?: (id: number) => void;
    onDelete?: (id: number) => void;
    onDownload?: (id: number) => void;
    onRename?: (id: number, newName: string) => void;
    onDuplicate?: (item: any) => void;
    onAddLoker?: (item: any) => void;
    onSelect?: (id: number) => void;
}

export default function CvCard({
    item,
    loadingIdAction,
    onEdit,
    onDelete,
    onDownload,
    onRename,
    onDuplicate,
    onAddLoker,
    onSelect,
}: CvCardProps) {
    const isLoading = loadingIdAction === item.id;

    return (
        <div className="bg-white rounded-2xl border border-gray-200 shadow-sm hover:shadow-md transition-shadow duration-200 flex flex-col overflow-hidden">
            {/* Preview Image Area */}
            <div className="w-full h-48 bg-gray-100 relative flex-shrink-0">
                {item.preview_image ? (
                    <Image
                        src={item.preview_image}
                        alt={item.cv_name || "Preview CV"}
                        fill
                        sizes="(max-width: 768px) 100vw, 33vw"
                        className="object-cover object-top"
                        loading="lazy"
                    />
                ) : (
                    <div className="w-full h-full flex items-center justify-center">
                        <svg className="w-14 h-14 text-gray-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                        </svg>
                    </div>
                )}
            </div>

            {/* Card Body */}
            <div className="flex flex-col flex-1 p-4 gap-3">
                {/* Title & Date */}
                <div>
                    <div className="font-semibold text-sm text-gray-900 mb-0.5">
                        {onSelect ? (
                            <span>{item.cv_name || "Tanpa Nama"}</span>
                        ) : (
                            <EditableCvId
                                initialId={item.cv_name}
                                cvRowId={item.id}
                                idCv={String(item.id)}
                                onSuccess={(newId) => onRename && onRename(item.id, newId)}
                            />
                        )}
                    </div>
                    <p className="text-xs text-gray-400">
                        {new Date(item.createdAt).toLocaleDateString("id-ID", {
                            year: "numeric",
                            month: "long",
                            day: "numeric",
                        })}
                    </p>
                </div>

                {/* Action Buttons */}
                <div className="mt-auto flex gap-2 pt-2 border-t border-gray-100">
                    {onSelect ? (
                        <button
                            onClick={() => onSelect(item.id)}
                            disabled={isLoading}
                            className="flex-1 flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-semibold rounded-lg bg-secondary text-accent hover:bg-secondary/90 transition-colors disabled:opacity-50"
                        >
                            {isLoading ? "Memproses..." : "Pilih CV Ini"}
                        </button>
                    ) : (
                        <>
                            {/* Edit */}
                            {onEdit && (
                                <button
                                    onClick={() => onEdit(item.id)}
                                    disabled={isLoading}
                                    className="flex-1 flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-semibold rounded-lg border border-gray-200 text-gray-700 hover:bg-gray-50 transition-colors disabled:opacity-50"
                                >
                                    <Pencil className="w-3.5 h-3.5" />
                                    Edit
                                </button>
                            )}

                            {/* Download */}
                            {onDownload && (
                                <button
                                    onClick={() => onDownload(item.id)}
                                    disabled={isLoading}
                                    className="flex-1 flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-semibold rounded-lg border border-gray-200 text-gray-700 hover:bg-gray-50 transition-colors disabled:opacity-50"
                                >
                                    <Download className="w-3.5 h-3.5" />
                                    Download
                                </button>
                            )}

                            {/* Add Loker */}
                            {onAddLoker && (
                                <button
                                    onClick={() => onAddLoker(item)}
                                    disabled={isLoading}
                                    title="Jadikan Loker"
                                    className="flex items-center justify-center px-2.5 py-2 text-xs font-semibold rounded-lg border border-gray-200 text-gray-700 hover:bg-blue-50 hover:text-blue-600 transition-colors disabled:opacity-50"
                                >
                                    <Briefcase className="w-3.5 h-3.5" />
                                </button>
                            )}

                            {/* Duplicate */}
                            {onDuplicate && (
                                <button
                                    onClick={() => onDuplicate(item)}
                                    disabled={isLoading}
                                    title="Duplikat"
                                    className="flex items-center justify-center px-2.5 py-2 text-xs font-semibold rounded-lg border border-gray-200 text-gray-700 hover:bg-gray-50 transition-colors disabled:opacity-50"
                                >
                                    {isLoading ? (
                                        <Loader2 className="w-3.5 h-3.5 animate-spin text-accent" />
                                    ) : (
                                        <Copy className="w-3.5 h-3.5" />
                                    )}
                                </button>
                            )}

                            {/* Delete */}
                            {onDelete && (
                                <button
                                    onClick={() => onDelete(item.id)}
                                    disabled={isLoading}
                                    title="Hapus"
                                    className="flex items-center justify-center px-2.5 py-2 text-xs font-semibold rounded-lg border border-red-100 text-red-500 hover:bg-red-50 transition-colors disabled:opacity-50"
                                >
                                    <Trash2 className="w-3.5 h-3.5" />
                                </button>
                            )}
                        </>
                    )}
                </div>
            </div>
        </div>
    );
}
