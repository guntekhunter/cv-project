"use client";

import CvCard from "./CvCard";

interface CvTableProps {
    data: any[];
    isLoading: boolean;
    onEdit: (id: number) => void;
    onDelete: (id: number) => void;
    onDownload: (id: number) => void;
    onRename: (id: number, newName: string) => void;
    onDuplicate: (item: any) => void;
    onAddLoker: (item: any) => void;
    loadingIdAction: number | null;
}

// Skeleton card for loading state
function SkeletonCard() {
    return (
        <div className="bg-white rounded-2xl border border-gray-200 shadow-sm flex flex-col overflow-hidden">
            <div className="w-full h-48 bg-gray-100 animate-pulse" />
            <div className="p-4 flex flex-col gap-3">
                <div className="h-4 bg-gray-100 animate-pulse rounded w-3/4" />
                <div className="h-3 bg-gray-100 animate-pulse rounded w-1/2" />
                <div className="flex gap-2 pt-2 border-t border-gray-100">
                    <div className="flex-1 h-8 bg-gray-100 animate-pulse rounded-lg" />
                    <div className="flex-1 h-8 bg-gray-100 animate-pulse rounded-lg" />
                    <div className="w-9 h-8 bg-gray-100 animate-pulse rounded-lg" />
                    <div className="w-9 h-8 bg-gray-100 animate-pulse rounded-lg" />
                </div>
            </div>
        </div>
    );
}

export default function CvTable({
    data,
    isLoading,
    onEdit,
    onDelete,
    onDownload,
    onRename,
    onDuplicate,
    onAddLoker,
    loadingIdAction,
}: CvTableProps) {
    if (isLoading) {
        return (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
                {[...Array(6)].map((_, i) => <SkeletonCard key={i} />)}
            </div>
        );
    }

    if (!data?.length) {
        return (
            <div className="flex flex-col items-center justify-center py-16 text-gray-400">
                <svg className="w-14 h-14 mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                </svg>
                <p className="text-sm font-medium">Belum ada CV yang dibuat.</p>
            </div>
        );
    }

    return (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {data.map((item: any) => (
                <CvCard
                    key={item.id}
                    item={item}
                    loadingIdAction={loadingIdAction}
                    onEdit={onEdit}
                    onDelete={onDelete}
                    onDownload={onDownload}
                    onRename={onRename}
                    onDuplicate={onDuplicate}
                    onAddLoker={onAddLoker}
                />
            ))}
        </div>
    );
}
