import { NextRequest, NextResponse } from "next/server";
import { v2 as cloudinary } from "cloudinary";
import { supabase } from "@/lib/supabase";

// cloudinary config
cloudinary.config({
    cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
    api_key: process.env.CLOUDINARY_API_KEY,
    api_secret: process.env.CLOUDINARY_API_SECRET,
});

export async function POST(req: NextRequest) {
    try {
        const contentType = req.headers.get("content-type") || "";
        if (!contentType.includes("multipart/form-data")) {
            console.error("Invalid content-type:", contentType);
            return NextResponse.json({
                msg: "Content-Type must be multipart/form-data",
                statusCode: 400,
            });
        }

        const formData = await req.formData();
        const file = formData.get("file") as File | null;
        const cvId = formData.get("cvId") as string;

        if (!file || !cvId) {
            return NextResponse.json({
                msg: "File or CV ID not found",
                statusCode: 400,
            });
        }

        const bytes = await file.arrayBuffer();
        const buffer = Buffer.from(bytes);

        // Upload to cloudinary with persistent public_id
        // This will overwrite the existing image but keep the same URL
        const cloudinaryRes = await new Promise<any>((res, rej) => {
            const uploadStream = cloudinary.uploader.upload_stream(
                {
                    folder: "cv_previews",
                    public_id: `cv_${cvId}`,
                    overwrite: true,
                    invalidate: true, // Important to clear CDNs
                    resource_type: "image",
                },
                (error, result) => {
                    if (error) rej(error);
                    else res(result as any);
                }
            );
            uploadStream.end(buffer);
        });

        // Update Supabase with the secure_url
        const { error: supabaseError } = await supabase
            .from("Cv")
            .update({ preview_image: cloudinaryRes.secure_url })
            .eq("id", cvId);

        if (supabaseError) {
            return NextResponse.json({
                msg: "Failed to update Supabase",
                error: supabaseError,
                statusCode: 500,
            });
        }

        return NextResponse.json({
            msg: "Preview updated successfully",
            url: cloudinaryRes.secure_url,
            statusCode: 200,
        });
    } catch (error: any) {
        console.error("Error in update-preview route:", error);
        return NextResponse.json({
            msg: "Error in update-preview route",
            error: error.message,
            statusCode: 500,
        });
    }
}
