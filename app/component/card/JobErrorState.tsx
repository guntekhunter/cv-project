type JobErrorStateProps = {
  message: string;
  onRetry: () => void;
};

export default function JobErrorState({
  message,
  onRetry,
}: JobErrorStateProps) {
  return (
    <div className="rounded-2xl border border-red-100 bg-white px-6 py-16 text-center">
      <p className="font-semibold text-gray-800">{message}</p>

      <button
        type="button"
        onClick={onRetry}
        className="mt-4 rounded-xl bg-accent px-5 py-2.5 text-sm font-semibold text-white"
      >
        Coba Lagi
      </button>
    </div>
  );
}
