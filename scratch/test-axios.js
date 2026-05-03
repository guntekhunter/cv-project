const axios = require('axios');

async function test() {
  const payload = {
    id: null,
    subscriptionType: 2,
    price: 9000,
    cv_id: null,
    email: null,
    name: null,
    phone: null,
  };
  
  try {
    const res = await axios.post("http://localhost:3000/api/tokenizer", payload);
    console.log("Token:", res.data.token);
  } catch (error) {
    console.error("Error:", error.response ? error.response.data : error.message);
  }
}

test();
