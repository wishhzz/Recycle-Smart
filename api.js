const BASE_URL = 'https://c346-ca2-team11.onrender.com';

const safeJson = async (res) => {
    try {
        return await res.json();
    } catch {
        return null;
    }
};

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

    addItem: async (item) => {
        const res = await fetch(`${BASE_URL}/addrecyclable`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(item),
        });

        const data = await safeJson(res);

        if (!res.ok) {
            const msg = data?.message || 'Add failed';
            throw new Error(msg);
        }

        return data;
    },

    updateItem: async (id, item) => {
        const res = await fetch(`${BASE_URL}/recyclable/${id}`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(item),
        });

        const data = await safeJson(res);

        if (!res.ok) {
            const msg = data?.message || 'Update failed';
            throw new Error(msg);
        }

        return data;
    },

    deleteItem: async (id) => {
        const res = await fetch(`${BASE_URL}/recyclable/${id}`, {
            method: 'DELETE',
        });

        const data = await safeJson(res);

        if (!res.ok) {
            const msg = data?.message || 'Delete failed';
            throw new Error(msg);
        }

        return data;
    },
};
