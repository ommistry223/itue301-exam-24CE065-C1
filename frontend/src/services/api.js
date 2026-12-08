const API_BASE_URL =
  import.meta.env.VITE_API_URL || 'http://localhost:5000/api/v1';

/**
 * Fetches the backend health check endpoint to verify API and database status.
 * @returns {Promise<{success: boolean, message: string, database: string}>}
 */
export async function fetchApiHealth() {
  const response = await fetch(`${API_BASE_URL}/health`);

  if (!response.ok) {
    throw new Error(`Health check failed with status ${response.status}`);
  }

  return response.json();
}

export { API_BASE_URL };
