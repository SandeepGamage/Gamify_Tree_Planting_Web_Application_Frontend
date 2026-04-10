import axios from "axios";

const BASE_URL = `${import.meta.env.VITE_BACKEND_URL}/api/projects`;

export const userProjectService = {
  getActiveProjects: async () => {
    const res = await axios.get(`${BASE_URL}/user/active`);
    return res.data;
  },

  searchProjects: async (filters) => {
    const params = new URLSearchParams();

    if (filters.name) params.append("name", filters.name);
    if (filters.location) params.append("location", filters.location);

    const query = params.toString();

    const res = await axios.get(
      `${BASE_URL}/user/search${query ? `?${query}` : ""}`
    );

    return res.data;
  },

  participate: async (projectId) => {
    const res = await axios.post(`${BASE_URL}/${projectId}/participate`);
    return res.data;
  },

  leave: async (projectId) => {
    const res = await axios.post(`${BASE_URL}/${projectId}/leave`);
    return res.data;
  }
};