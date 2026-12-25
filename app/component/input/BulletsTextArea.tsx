"use client";

import React, { useRef } from "react";

interface TextAreaProps {
  name: string;
  value?: string;
  placeHolder?: string;
  onChange: (field: string, value: string) => void;
  onKeyDown?: (e: React.KeyboardEvent<HTMLTextAreaElement>) => void;
}

export default function BulletsTextArea({
  name,
  value = "",
  onChange,
  onKeyDown,
  placeHolder,
}: TextAreaProps) {
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    onKeyDown?.(e);

    if (e.defaultPrevented || e.key !== "Enter" || e.shiftKey) {
      return;
    }

    e.preventDefault();

    const textarea = e.currentTarget;
    const start = textarea.selectionStart;
    const end = textarea.selectionEnd;

    const before = value.slice(0, start);
    const after = value.slice(end);

    const lineStart = before.lastIndexOf("\n") + 1;
    const currentLine = before.slice(lineStart);

    let newValue: string;
    let cursorPosition: number;

    // Press Enter on an empty bullet to exit the list.
    if (currentLine.trim() === "•") {
      newValue = before.slice(0, lineStart) + "\n" + after;
      cursorPosition = lineStart + 1;
    } else {
      // Automatically start the next bullet.
      const insertion = "\n• ";
      newValue = before + insertion + after;
      cursorPosition = start + insertion.length;
    }

    onChange(name, newValue);

    requestAnimationFrame(() => {
      textareaRef.current?.setSelectionRange(cursorPosition, cursorPosition);
    });
  };

  const handlePaste = (e: React.ClipboardEvent<HTMLTextAreaElement>) => {
    const pastedText = e.clipboardData.getData("text");

    // Only format pasted text containing multiple lines.
    if (!pastedText.includes("\n")) return;

    e.preventDefault();

    const textarea = e.currentTarget;
    const start = textarea.selectionStart;
    const end = textarea.selectionEnd;

    const lines = pastedText
      .split(/\r?\n/)
      .map((line) => line.trim())
      .filter(Boolean)
      .map((line) => line.replace(/^(?:•\s*|[-*]\s+)/, "").trim())
      .filter(Boolean);

    const formattedText = lines.map((line) => `• ${line}`).join("\n");

    const before = value.slice(0, start);
    const after = value.slice(end);
    const newValue = before + formattedText + after;
    const cursorPosition = before.length + formattedText.length;

    onChange(name, newValue);

    requestAnimationFrame(() => {
      textareaRef.current?.setSelectionRange(cursorPosition, cursorPosition);
    });
  };

  return (
    <textarea
      ref={textareaRef}
      name={name}
      className="w-full border border-[#F6F6F6] rounded-[10px] h-[10rem] p-[1rem]"
      value={value}
      placeholder={placeHolder}
      onChange={(e) => onChange(name, e.target.value)}
      onKeyDown={handleKeyDown}
      onPaste={handlePaste}
    />
  );
}
