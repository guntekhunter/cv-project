"use client";
import React from "react";

type SubmitButtonProps = {
  loading?: boolean;
  disabled?: boolean;
  className?: string;
  children?: string;
};

export default function ButtonSubmited({
  loading = false,
  disabled,
  className,
  children,
}: SubmitButtonProps) {
  return (
    <button
      className={`bg-secondary rounded-[10px] p-[1rem] w-full text-accent md:text-[.6rem] text-[.5rem] ${
        (loading || disabled) && "opacity-50 cursor-not-allowed"
      } ${className}`}
      type="submit"
      disabled={loading || disabled}
    >
      {loading ? "Loading..." : children}
    </button>
  );
}
