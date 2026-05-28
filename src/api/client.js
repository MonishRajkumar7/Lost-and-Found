import axios from 'axios';

const API_BASE_URL = 'http://localhost:5000/api';

/**
 * Report a lost or found item
 */
export async function reportItem(formData) {
    try {
        const data = new FormData();
        data.append('type', formData.type);
        data.append('title', formData.title);
        data.append('category', formData.category);
        data.append('description', formData.description || '');
        data.append('zone', formData.zone);
        data.append('color', formData.color || '');

        if (formData.imageFile) {
            data.append('image', formData.imageFile);
        }

        const response = await axios.post(`${API_BASE_URL}/report`, data, {
            headers: {
                'Content-Type': 'multipart/form-data'
            }
        });

        return response.data;
    } catch (error) {
        console.error('Report error:', error);
        throw error;
    }
}

/**
 * Find matches for a lost item
 */
export async function findMatches(lostItemId) {
    try {
        const response = await axios.post(`${API_BASE_URL}/match`, {
            lostId: lostItemId
        });

        return response.data.matches || [];
    } catch (error) {
        console.error('Match error:', error);
        throw error;
    }
}

/**
 * Get all items
 */
export async function getAllItems(type = null) {
    try {
        const url = type ? `${API_BASE_URL}/items?type=${type}` : `${API_BASE_URL}/items`;
        const response = await axios.get(url);
        return response.data.items || [];
    } catch (error) {
        console.error('Get items error:', error);
        throw error;
    }
}
