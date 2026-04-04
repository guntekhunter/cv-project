import { NextResponse } from "next/server";

export async function POST(req: Request) {
  const { email, firstName, lastName } = await req.json();

  try {
    const apiKey = process.env.BREVO_EMAIL_API;
    
    if (!apiKey) {
      console.error("BREVO_EMAIL_API is not defined in environment variables");
      return NextResponse.json({ error: "Email service configuration missing" }, { status: 500 });
    }

    const response = await fetch("https://api.brevo.com/v3/contacts", {
      method: "POST",
      headers: {
        accept: "application/json",
        "api-key": apiKey,
        "content-type": "application/json",
      },
      body: JSON.stringify({
        email,
        listIds: [5], // Replace with your list ID from Brevo
        updateEnabled: true,
      }),
    });

    if (!response.ok) {
      const errorData = await response.json();
      console.error("Brevo API error:", errorData);
      return NextResponse.json({ error: errorData }, { status: response.status });
    }

    const data = await response.json();
    return NextResponse.json({ success: true, data });
  } catch (error) {
    console.error("Unexpected error in create-new-user-email:", error);
    return NextResponse.json({ error: String(error) }, { status: 500 });
  }
}
