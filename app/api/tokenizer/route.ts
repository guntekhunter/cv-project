import Midtrans from "midtrans-client";
import { NextRequest, NextResponse } from "next/server";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    console.log("Tokenizer Request Body:", JSON.stringify(body, null, 2));
    const { id, subscriptionType, price, cv_id, email, name, phone } = body;

    let snap = new Midtrans.Snap({
      isProduction: true,
      serverKey: (process.env.SECRET || "").trim(),
      clientKey: (process.env.NEXT_PUBLIC_CLIENT || "").trim(),
    });

    console.log("Using Server Key (first 10 chars):", (process.env.SECRET || "").trim().substring(0, 10));

    // Parameter transaksi sesuai dokumentasi Midtrans
    const parameter = {
      transaction_details: {
        order_id: `CV-${id}-${subscriptionType}-${Math.floor(Date.now() / 3600000)}`,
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
        first_name: name || "Customer",
        last_name: "CV",
        email: email || "customer@buatcv.id",
        phone: phone || "081234567890",
        billing_address: {
          first_name: name || "Customer",
          last_name: "CV",
          email: email || "customer@buatcv.id",
          phone: phone || "081234567890",
          address: "Jl. Sudirman No. 1",
          city: "Jakarta",
          postal_code: "10220",
          country_code: "IDN",
        },
      },
      credit_card: {
        secure: true,
      },
    };

    console.log("Midtrans Parameter:", JSON.stringify(parameter, null, 2));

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
