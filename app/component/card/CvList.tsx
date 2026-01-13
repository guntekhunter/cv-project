"use client";

import { useState } from "react";
import dynamic from "next/dynamic";
import Image from "next/image";

const EditableCvId = dynamic(
    () => import("../input/EditableCvId"),
    {
        ssr: false,
        loading: () => <p className="text-xs text-gray-300">Loading...</p>,
    }
);

interface CvListProps {
    data: any[];
    isLoading: boolean;
    onEdit: (id: number) => void;
    onDelete: (id: number) => void;
    onDownload: (id: number) => void;
    onRename: (id: number, newName: string) => void;
    onDuplicate: (item: any) => void;
    loadingIdAction: number | null;
}

export default function CvList({
    data,
    isLoading,
    onEdit,
    onDelete,
    onDownload,
    onRename,
    onDuplicate,
    loadingIdAction
}: CvListProps) {
    const [openIndex, setOpenIndex] = useState<number | null>(null);
    const [hoveredImage, setHoveredImage] = useState<string | null>(null);
    const [hoverPos, setHoverPos] = useState({ x: 0, y: 0 });

    if (isLoading) {
        return (
            <div className="space-y-4">
                {[...Array(3)].map((_, i) => (
                    <div key={i} className="h-24 bg-gray-100 rounded-lg animate-pulse" />
                ))}
            </div>
        );
    }

    if (!data?.length) {
        return <div className="text-center text-gray-500 py-8">Belum ada CV</div>;
    }

    return (
        <div className="space-y-4">
            {data.map((item: any, index: number) => (
                <div
                    key={item.id}
                    className="p-6 border border-gray-200 rounded-xl flex justify-between items-start bg-white shadow-sm hover:shadow-md transition-shadow duration-200"
                >
                    <div className="flex gap-4 items-center">
                        {item.preview_image ? (
                            <div
                                className="w-16 h-20 relative bg-gray-100 rounded border border-gray-100 overflow-hidden flex-shrink-0 cursor-zoom-in transition-transform hover:scale-105"
                                onMouseEnter={(e) => {
                                    const rect = e.currentTarget.getBoundingClientRect();
                                    const isMobile = window.innerWidth < 768;
                                    setHoveredImage(item.preview_image);
                                    if (isMobile) {
                                        // Center on screen for mobile
                                        setHoverPos({
                                            x: (window.innerWidth - 250) / 2,
                                            y: (window.innerHeight - 350) / 2
                                        });
                                    } else {
                                        setHoverPos({ x: rect.right + 10, y: rect.top - 50 });
                                    }
                                }}
                                onMouseLeave={() => setHoveredImage(null)}
                            >
                                <Image
                                    src={item.preview_image}
                                    alt={item.cv_name || "Preview"}
                                    fill
                                    sizes="64px"
                                    className="object-cover object-top"
                                />
                            </div>
                        ) : (
                            <div className="w-16 h-20 bg-gray-50 rounded border border-dashed border-gray-200 flex items-center justify-center flex-shrink-0">
                                <svg className="w-6 h-6 text-gray-300" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"></path></svg>
                            </div>
                        )}
                        <div>
                            <div className="font-medium text-sm mb-1 text-gray-900">
                                <EditableCvId
                                    initialId={item.cv_name}
                                    cvRowId={item.id}
                                    idCv={String(item.id)}
                                    onSuccess={(newId) => onRename(item.id, newId)}
                                />
                            </div>
                            <p className="text-xs text-gray-500">
                                {new Date(item.createdAt).toLocaleDateString("id-ID", {
                                    year: 'numeric',
                                    month: 'long',
                                    day: 'numeric'
                                })}
                            </p>
                        </div>
                    </div>
                    <div className="relative">
                        <button
                            onClick={() => setOpenIndex(openIndex === index ? null : index)}
                            className="px-3 py-1.5 ring-1 ring-accent/20 rounded-md bg-secondary/10 text-accent font-medium text-xs hover:bg-secondary/20 transition-colors"
                        >
                            {loadingIdAction === item.id ? "Loading..." : "Pilih Tindakan"}
                        </button>

                        {openIndex === index && (
                            <div className="absolute right-0 w-40 top-10 text-xs bg-white rounded-lg shadow-xl ring-1 ring-black/5 z-20 overflow-hidden">
                                <div className="py-1">
                                    <button
                                        onClick={() => {
                                            onDownload(item.id);
                                            setOpenIndex(null);
                                        }}
                                        className="flex items-center gap-3 w-full text-left px-4 py-2.5 text-gray-700 hover:bg-gray-50 transition-colors"
                                    >
                                        <img src="/icons/download.png" alt="" className="w-4 h-4 opacity-70" />
                                        Download
                                    </button>

                                    <button
                                        onClick={() => {
                                            onEdit(item.id);
                                            setOpenIndex(null);
                                        }}
                                        className="flex items-center gap-3 w-full text-left px-4 py-2.5 text-gray-700 hover:bg-gray-50 transition-colors"
                                    >
                                        <img src="/icons/edit.png" alt="" className="w-4 h-4 opacity-70" />
                                        Edit
                                    </button>

                                    <button
                                        onClick={() => {
                                            onDuplicate(item);
                                            setOpenIndex(null);
                                        }}
                                        className="flex items-center gap-3 w-full text-left px-4 py-2.5 text-gray-700 hover:bg-gray-50 transition-colors"
                                    >
                                        <img src="/icons/plus.png" alt="" className="w-4 h-4 opacity-70" />
                                        Duplikat
                                    </button>

                                    <button
                                        onClick={() => {
                                            onDelete(item.id);
                                            setOpenIndex(null);
                                        }}
                                        className="flex items-center gap-3 w-full text-left px-4 py-2.5 text-red-600 hover:bg-red-50 transition-colors"
                                    >
                                        <img src="/icons/delete.png" alt="" className="w-4 h-4 opacity-70" />
                                        Hapus
                                    </button>
                                </div>
                            </div>
                        )}
                    </div>
                </div>
            ))}

            {/* Hover Preview Overlay */}
            {hoveredImage && (
                <div
                    className="fixed z-[100] w-[250px] h-[350px] bg-white rounded-xl shadow-2xl border border-gray-200 overflow-hidden pointer-events-none transition-all duration-200 ease-out"
                    style={{
                        left: `${hoverPos.x}px`,
                        top: `${hoverPos.y}px`,
                        opacity: hoveredImage ? 1 : 0,
                        transform: hoveredImage ? 'scale(1)' : 'scale(0.95)',
                    }}
                >
                    <Image
                        src={hoveredImage}
                        alt="Zoomed Preview"
                        fill
                        className="object-cover object-top"
                        unoptimized
                    />
                </div>
            )}
        </div>
    );
}
