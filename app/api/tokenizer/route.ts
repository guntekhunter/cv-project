import Midtrans from "midtrans-client";
import { NextRequest, NextResponse } from "next/server";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    console.log("Tokenizer Request Body:", JSON.stringify(body, null, 2));

    const { id, subscriptionType, price, cv_id, email, name, phone } = body;

    const userId = id || "0";
    const timestamp = Date.now();
    const orderId = `ORDER-${userId}-${timestamp}`;

    // Fallback logic for name and phone
    const fallbackName = email 
      ? email.split("@")[0].replace(/[^a-zA-Z0-9]/g, "") 
      : `User${userId}`;
    const finalName = name || fallbackName;

    const finalPhone = phone && /^\d+$/.test(phone) && phone.startsWith("62")
      ? phone 
      : `62811${userId.toString().padStart(8, "0")}`;

    console.log("Generating transaction for:", {
      email: email || "N/A",
      name: finalName,
      phone: finalPhone,
      order_id: orderId
    });

    let snap = new Midtrans.Snap({
      isProduction: false,
      serverKey: (process.env.SECRET || "").trim(),
      clientKey: (process.env.NEXT_PUBLIC_CLIENT || "").trim(),
    });

    console.log("Using Server Key (first 10 chars):", (process.env.SECRET || "").trim().substring(0, 10));

    // Parameter transaksi sesuai dokumentasi Midtrans
    const parameter = {
      transaction_details: {
        order_id: orderId,
        gross_amount: Math.floor(Number(price)),
      },
      item_details: [
        {
          id: subscriptionType.toString(),
          price: Math.floor(Number(price)),
          quantity: 1,
          name: `${subscriptionType} Subscription`,
        },
      ],
      customer_details: {
        first_name: finalName,
        email: email || "customer@buatcv.id",
        phone: finalPhone,
      },
      credit_card: {
        secure: true,
      },
    };

    console.log("Midtrans Payload:", JSON.stringify(parameter, null, 2));

    // Panggil fungsi createTransaction (pakai tanda kurung!)
    const transaction = await snap.createTransaction(parameter);
    console.log("Midtrans Token Result:", transaction.token);

    return NextResponse.json({ token: transaction.token });
  } catch (error: any) {
    console.error("Midtrans error details:", error);
    return NextResponse.json(
      {
        error: "Failed to create transaction",
        message: error.message,
        details: error.ApiResponse || null
      },
      { status: 500 }
    );
  }
}
