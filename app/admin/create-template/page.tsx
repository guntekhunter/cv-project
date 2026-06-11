"use client";

import React from "react";

export default function CreateTemplatePage() {
  return (
    <div className="w-full flex flex-col items-center min-h-screen bg-[#FBFBFB] py-[6rem] text-black">
      <div className="w-[95%] rounded-lg border border-gray-200 bg-white p-8 shadow-sm space-y-4">
        <div className="border-b pb-4">
          <h1 className="text-2xl font-bold text-gray-800">Create Template</h1>
          <p className="text-sm text-gray-500 mt-1">Halaman pembuatan template baru (Hanya untuk Admin).</p>
        </div>
        
        {/* Blank template editor section */}
        <div className="flex flex-col items-center justify-center py-20 border-2 border-dashed border-gray-300 rounded-lg bg-gray-50">
          <div className="text-center space-y-2">
            <svg 
              className="mx-auto h-12 w-12 text-gray-400" 
              fill="none" 
              viewBox="0 0 24 24" 
              stroke="currentColor" 
              aria-hidden="true"
            >
              <path 
                strokeLinecap="round" 
                strokeLinejoin="round" 
                strokeWidth={2} 
                d="M12 4v16m8-8H4" 
              />
            </svg>
            <h3 className="mt-2 text-sm font-semibold text-gray-900">Belum ada konten</h3>
            <p className="mt-1 text-sm text-gray-500">Mulai membuat template baru dengan menambahkan komponen.</p>
          </div>
        </div>
      </div>
    </div>
  );
}
