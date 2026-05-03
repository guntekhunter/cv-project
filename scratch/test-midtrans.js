const Midtrans = require('midtrans-client');

let snap = new Midtrans.Snap({
  isProduction: false,
  serverKey: "Mid-server-cybD2rZeihcW-FMqBR55TG2E",
  clientKey: "Mid-client-OHhsMLvvPtYbq61W",
});

const parameter = {
  transaction_details: {
    order_id: `ORDER-TEST-${Date.now()}`,
    gross_amount: 9000,
  },
  item_details: [
    {
      id: "2",
      price: 9000,
      quantity: 1,
      name: `2 Subscription`,
    },
  ],
  customer_details: {
    first_name: "Test",
    email: "test@example.com",
    phone: "081234567890",
  },
  credit_card: {
    secure: true,
  },
};

snap.createTransaction(parameter).then((transaction) => {
  console.log("Token:", transaction.token);
}).catch((error) => {
  console.error("Error:", error.message);
  console.error(error.ApiResponse);
});
