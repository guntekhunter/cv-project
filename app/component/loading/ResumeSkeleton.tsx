// components/ResumeSkeleton.tsx
export default function ResumeSkeleton() {
  return (
    <div className="p-6 animate-pulse space-y-6">
      {/* Avatar */}
      <div className="h-24 w-24 bg-gray-200 rounded-full mx-auto" />

      {/* Name */}
      <div className="h-6 bg-gray-200 rounded w-2/3 mx-auto" />

      {/* Section bars */}
      <div className="space-y-3 mt-4">
        <div className="h-4 bg-gray-200 rounded w-full"></div>
        <div className="h-4 bg-gray-200 rounded w-5/6"></div>
        <div className="h-4 bg-gray-200 rounded w-3/4"></div>
      </div>

      {/* Another section */}
      <div className="space-y-3 mt-4">
        <div className="h-4 bg-gray-200 rounded w-full"></div>
        <div className="h-4 bg-gray-200 rounded w-5/6"></div>
      </div>
    </div>
  );
}
