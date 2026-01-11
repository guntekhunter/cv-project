"use client";

import { useState } from "react";
import dynamic from "next/dynamic";

const EditableCvId = dynamic(
    () => import("../input/EditableCvId"),
    {
        ssr: false,
        loading: () => <p className="text-xs text-gray-300">Loading...</p>,
    }
);

interface CvTableProps {
    data: any[];
    isLoading: boolean;
    onEdit: (id: number) => void;
    onDelete: (id: number) => void;
    onDownload: (id: number) => void;
    onRename: (id: number, newName: string) => void;
    loadingIdAction: number | null;
}

export default function CvTable({
    data,
    isLoading,
    onEdit,
    onDelete,
    onDownload,
    onRename,
    loadingIdAction
}: CvTableProps) {
    const [openIndex, setOpenIndex] = useState<number | null>(null);

    if (isLoading) {
        return (
            <div className="space-y-2">
                {[...Array(5)].map((_, i) => (
                    <div key={i} className="h-12 bg-gray-50 rounded animate-pulse" />
                ))}
            </div>
        );
    }

    return (
        <div className="overflow-hidden rounded-xl border border-gray-200 shadow-sm">
            <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                    <tr>
                        <th className="px-6 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Nama CV</th>
                        <th className="px-6 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Tanggal Buat</th>
                        <th className="px-6 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Nama Lengkap</th>
                        <th className="px-6 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Tindakan</th>
                    </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                    {data?.length > 0 ? (
                        data.map((item: any, index: number) => (
                            <tr key={item.id} className="hover:bg-gray-50 transition-colors">
                                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                                    <EditableCvId
                                        initialId={item.cv_name}
                                        cvRowId={item.id}
                                        idCv={String(item.id)}
                                        onSuccess={(newId) => onRename(item.id, newId)}
                                    />
                                </td>
                                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                    {new Date(item.createdAt).toLocaleDateString("id-ID", {
                                        year: 'numeric',
                                        month: 'long',
                                        day: 'numeric'
                                    })}
                                </td>
                                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                    {item.personalData?.name || "-"}
                                </td>
                                <td className="px-6 py-4 whitespace-nowrap text-sm font-medium relative">
                                    <button
                                        onClick={() => setOpenIndex(openIndex === index ? null : index)}
                                        className="px-3 py-1.5 ring-1 ring-accent/20 rounded-md bg-secondary/10 text-accent font-medium text-xs hover:bg-secondary/20 transition-colors flex items-center gap-1"
                                    >
                                        {loadingIdAction === item.id ? "Loading..." : "Pilih Tindakan"}
                                        <svg className={`w-3 h-3 transition-transform ${openIndex === index ? 'rotate-180' : ''}`} fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7"></path></svg>
                                    </button>

                                    {openIndex === index && (
                                        <div className="absolute right-6 top-12 w-40 bg-white rounded-lg shadow-xl ring-1 ring-black/5 z-20 overflow-hidden">
                                            <div className="py-1">
                                                <button
                                                    onClick={() => {
                                                        onDownload(item.id);
                                                        setOpenIndex(null);
                                                    }}
                                                    className="flex items-center gap-3 w-full text-left px-4 py-2 text-gray-700 hover:bg-gray-50 text-xs"
                                                >
                                                    <img src="/icons/download.png" alt="" className="w-4 h-4 opacity-70" />
                                                    Download
                                                </button>
                                                <button
                                                    onClick={() => {
                                                        onEdit(item.id);
                                                        setOpenIndex(null);
                                                    }}
                                                    className="flex items-center gap-3 w-full text-left px-4 py-2 text-gray-700 hover:bg-gray-50 text-xs"
                                                >
                                                    <img src="/icons/edit.png" alt="" className="w-4 h-4 opacity-70" />
                                                    Edit
                                                </button>
                                                <button
                                                    onClick={() => {
                                                        onDelete(item.id);
                                                        setOpenIndex(null);
                                                    }}
                                                    className="flex items-center gap-3 w-full text-left px-4 py-2 text-red-600 hover:bg-red-50 text-xs"
                                                >
                                                    <img src="/icons/delete.png" alt="" className="w-4 h-4 opacity-70" />
                                                    Hapus
                                                </button>
                                            </div>
                                        </div>
                                    )}
                                </td>
                            </tr>
                        ))
                    ) : (
                        <tr>
                            <td colSpan={4} className="px-6 py-10 text-center text-sm text-gray-500">
                                Belum ada CV yang dibuat.
                            </td>
                        </tr>
                    )}
                </tbody>
            </table>
        </div>
    );
}
