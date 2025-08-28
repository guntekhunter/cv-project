import axios from "axios";

export const getToken = async (payload: any) => {
  try {
    const res = await axios.post("/api/tokenizer", payload);
    return res;
  } catch (error) {
    console.log("Failed to fetch organisations", error);
  }
};
