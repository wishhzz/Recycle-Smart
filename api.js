const BASE_URL = 'https://c346-ca2-team11.onrender.com';

export const api = {
  getAllItems: async () => {
    try {
      const response = await fetch(`${BASE_URL}/allrecyclable`);
      const data = await response.json();
      return Array.isArray(data) ? data : [];
    } catch (error) {
      console.error("Fetch Error:", error);
      return [];
    }
  },
};