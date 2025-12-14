// /app/api/get/get-articles/route.ts
import { NextRequest, NextResponse } from "next/server";
import { getCategorisedArticles } from "@/lib/article";

export function POST() {
  try {
    const articles = getCategorisedArticles(); // sync, hapus await
    return NextResponse.json({ status: true, data: articles });
  } catch (error) {
    console.error(error);
    return NextResponse.json({ status: false }, { status: 500 });
  }
}
