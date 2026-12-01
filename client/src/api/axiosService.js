import axiosInstance from "./axiosInstance";

// Common API call function used by every service
// data has no default: with data = null axios sent the text "null" as the
// DELETE body and JSON Server answered 400, so deleting a room failed
const commonAPI = async (method, url, data, params = null) => {
  const response = await axiosInstance({ method, url, data, params });
  return response.data;
};

export default commonAPI;
