"use client";

import useSWR from "swr";
import { getAllData } from "@/app/fetch/get/fetch";

const fetcher = async ([cvId, personalId]: [number, number]) => {
    if (!cvId || cvId === 0) return null;
    const res = await getAllData(cvId, personalId);
    return res?.data;
};

export const useCvData = (cvId: number | null, personalId: number | null) => {
    const { data, error, isLoading, mutate } = useSWR(
        cvId && cvId > 0 ? [cvId, personalId || 0] : null,
        fetcher,
        {
            revalidateOnFocus: false,
            revalidateOnReconnect: false,
            keepPreviousData: true, // This is key for smooth transitions
        }
    );

    return {
        cvData: data,
        isLoading,
        isError: error,
        mutate,
    };
};
