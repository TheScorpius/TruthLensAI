import { getFunctions, httpsCallable } from 'firebase/functions';
import app from '../config/firebase.js';

/**
 * Calls the secure Firebase Cloud Function 'analyzeNews'
 * instead of hitting the Gemini API directly from the client.
 */
export async function analyzeNews(payload) {
  // Initialize functions with the default region (us-central1)
  const functions = getFunctions(app);
  const analyzeNewsCallable = httpsCallable(functions, 'analyzeNews');
  
  try {
    // Send the payload securely inside an HTTP POST request
    const response = await analyzeNewsCallable(payload);
    
    // The structured JSON is inside response.data
    return response.data;
  } catch (error) {
    console.error('Failed to call backend analysis:', error);
    throw new Error(error.message || 'Failed to process the analysis securely. Please try again later.');
  }
}
