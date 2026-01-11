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
    loadingIdAction: number | null;
}

export default function CvList({
    data,
    isLoading,
    onEdit,
    onDelete,
    onDownload,
    onRename,
    loadingIdAction
}: CvListProps) {
    const [openIndex, setOpenIndex] = useState<number | null>(null);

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
        </div>
    );
}
