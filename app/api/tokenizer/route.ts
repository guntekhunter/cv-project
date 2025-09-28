import Midtrans from "midtrans-client";
import { NextRequest, NextResponse } from "next/server";

let snap = new Midtrans.Snap({
  // sandbox
  // isProduction: false,

  // productions
  isProduction: true,
  serverKey: process.env.SECRET as string,
  clientKey: process.env.NEXT_PUBLIC_CLIENT as string,
});

export async function POST(req: NextRequest) {
  try {
    const { id, subscriptionType, price, cv_id } = await req.json();

    console.log(id, subscriptionType, price);

    // Parameter transaksi sesuai dokumentasi Midtrans
    const parameter = {
      transaction_details: {
        order_id: `order-${id}-${Date.now()}`,
        gross_amount: price,
      },
      item_details: [
        {
          id: subscriptionType,
          price: price,
          quantity: 1,
          name: `${subscriptionType} Subscription`,
        },
      ],
      customer_details: {
        first_name: "Customer",
        last_name: "Name",
        email: "customer@example.com",
        phone: "08123456789",
      },
      credit_card: {
        secure: true,
      },
    };

    // Panggil fungsi createTransaction (pakai tanda kurung!)
    const transaction = await snap.createTransaction(parameter);

    console.log(transaction, "ini transaction");
    return NextResponse.json({ token: transaction.token });
  } catch (error) {
    console.error("Midtrans error:", error);
    return NextResponse.json(
      { error: "Failed to create transaction" },
      { status: 500 }
    );
  }
}
