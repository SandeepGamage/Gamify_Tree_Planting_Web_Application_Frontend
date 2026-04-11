import axios from "axios";

const BASE_URL = `${import.meta.env.VITE_BACKEND_URL}/api/projects`;

const getAuthConfig = () => {
  const token = localStorage.getItem("token");
  return {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  };
};

export const projectService = {
  getAllProjects: async () => {
    const res = await axios.get(BASE_URL);
    return res.data;
  },

  searchProjects: async (filters) => {
    const params = new URLSearchParams();

    if (filters.location) params.append("location", filters.location);
    if (filters.type) params.append("type", filters.type);
    if (filters.name) params.append("name", filters.name);
    if (filters.status) params.append("status", filters.status);

    const query = params.toString();
    const res = await axios.get(
      query ? `${BASE_URL}/search?${query}` : BASE_URL
    );
    return res.data;
  },

  getProjectById: async (projectId) => {
    const res = await axios.get(`${BASE_URL}/${projectId}`);
    return res.data;
  },

  createProject: async (payload) => {
    const res = await axios.post(BASE_URL, payload, getAuthConfig());
    return res.data;
  },

  updateProject: async (projectId, payload) => {
    const res = await axios.put(`${BASE_URL}/${projectId}`, payload, getAuthConfig());
    return res.data;
  },

  archiveProject: async (projectId) => {
    const res = await axios.delete(`${BASE_URL}/${projectId}`, getAuthConfig());
    return res.data;
  },

  completeProject: async (projectId) => {
    const res = await axios.post(`${BASE_URL}/${projectId}/completion`, {}, getAuthConfig());
    return res.data;
  },

  getProjectWeather: async (projectId) => {
    const res = await axios.get(`${BASE_URL}/${projectId}/weather`, getAuthConfig());
    return res.data;
  },
};