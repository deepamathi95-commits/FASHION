
import api from "./api";

export const getHomepageBanners = async () => {
  const response = await api.get("website/banners/");
  return response.data;
};
