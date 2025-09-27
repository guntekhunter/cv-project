import openai from "@/app/utils/openai";
import { NextRequest } from "next/server";

export const runtime = "edge"; // Required for streaming on Vercel Edge

export async function POST(req: NextRequest) {
  const reqBody = await req.json();
  const { jobTitle, company, role, jobDescription, beforeGenerate, languange } =
    reqBody.data;

  const encoder = new TextEncoder();

  const forbiddenWords = [
    "fungsional",
    "unggulan",
    "no.1",
    "paling",
    "leading",
    "fungsionalitas",
  ];

  // Prompt dynamic sesuai bahasa user
  let userContent = `
Buat deskripsi pekerjaan dalam format **bullet point** (maksimal 3 poin) menggunakan bahasa **${languange}**.  
Setiap poin harus mengikuti struktur ini:  
**(Kata kerja pembuka) + (Peran yang dikerjakan) + (Alat/teknologi yang digunakan, jika ada) + (Tujuan/hasil yang dicapai) + (Durasi atau pencapaian, jika relevan).**

Tulis poin seperti contoh berikut (tetapi tetap gunakan bahasa **${languange}**):  
• Memimpin tim proyek pengembangan aplikasi menggunakan React dan Next.js untuk meluncurkan produk tepat waktu dalam 6 bulan  
• Bertanggung jawab mengelola akun media sosial dengan strategi konten kreatif, meningkatkan follower dari 5k menjadi 100k dalam 1 bulan  

Gunakan bahasa **${languange}** yang sederhana, profesional, dan mudah dipahami.  
Hindari kata klise seperti: ${forbiddenWords.join(", ")}.  

Informasi pekerjaan:  
- Nama pekerjaan: ${jobTitle}  
- Role: ${role}  
- Perusahaan: ${company}
- Deskripsi pekerjaan yang mau dilamar: ${jobDescription}

${beforeGenerate ? `${beforeGenerate} → perbaiki ini agar lebih cocok dengan job description` : ""}
`;

  const stream = new ReadableStream({
    async start(controller) {
      try {
        const completion = await openai.chat.completions.create({
          model: "gpt-4o",
          stream: true,
          temperature: 0.3,
          // remove response_format if you want plain bullet points instead of JSON
          messages: [
            {
              role: "system",
              content: `You are an expert career consultant and job description writer. Always create job descriptions exactly in ${languange} and avoid the words: ${forbiddenWords.join(
                ", "
              )}.`,
            },
            {
              role: "user",
              content: userContent,
            },
          ],
        });

        for await (const chunk of completion) {
          const content = chunk.choices?.[0]?.delta?.content;
          if (content) {
            controller.enqueue(encoder.encode(content));
          }
        }

        controller.close();
      } catch (err: any) {
        console.error("Streaming error:", err);
        controller.enqueue(encoder.encode("ERROR: " + err.message));
        controller.close();
      }
    },
  });

  return new Response(stream, {
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Cache-Control": "no-cache",
    },
  });
}
