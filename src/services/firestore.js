import { db } from '../config/firebase';
import {
  collection,
  setDoc,
  doc,
  getDoc,
  query,
  where,
  orderBy,
  getDocs,
  serverTimestamp,
  onSnapshot,
  limit
} from 'firebase/firestore';

const COLLECTION = 'analyses';

/**
 * Save an analysis result to Firestore.
 * Returns the document ID.
 */
export async function saveAnalysis(userId, data) {
  try {
    // Generate a new document reference to get the ID immediately
    const docRef = doc(collection(db, COLLECTION));
    
    // Save to Firestore in the background (optimistic UI pattern)
    // We intentionally don't await this so the UI updates instantly
    setDoc(docRef, {
      userId,
      headline: data.headline,
      sourceType: data.sourceType,
      cnnScore: data.cnnScore,
      cnnFinding: data.cnnFinding,
      rnnScore: data.rnnScore,
      rnnFinding: data.rnnFinding,
      annScore: data.annScore,
      verdict: data.verdict,
      confidence: data.confidence,
      sourceCredibility: data.sourceCredibility,
      explanations: data.explanations,
      createdAt: serverTimestamp(),
    }).catch(error => {
      console.error('Background sync failed:', error);
    });

    return docRef.id;
  } catch (error) {
    console.error('Error saving analysis:', error);
    throw new Error('Failed to save analysis. Please try again.');
  }
}

/**
 * Get all analyses for a specific user, newest first.
 */
export async function getUserAnalyses(userId) {
  try {
    const q = query(
      collection(db, COLLECTION),
      where('userId', '==', userId),
      orderBy('createdAt', 'desc')
    );
    const snapshot = await getDocs(q);
    return snapshot.docs.map((d) => ({
      id: d.id,
      ...d.data(),
      createdAt: d.data().createdAt?.toDate?.()?.toISOString() || new Date().toISOString(),
    }));
  } catch (error) {
    console.error('Error fetching analyses:', error);
    throw new Error('Failed to load history.');
  }
}

/**
 * Get a single analysis by document ID.
 */
export async function getAnalysisById(docId) {
  try {
    const snap = await getDoc(doc(db, COLLECTION, docId));
    if (!snap.exists()) return null;
    const data = snap.data();
    return {
      id: snap.id,
      ...data,
      createdAt: data.createdAt?.toDate?.()?.toISOString() || new Date().toISOString(),
    };
  } catch (error) {
    console.error('Error fetching analysis:', error);
    throw new Error('Failed to load result.');
  }
}

/**
 * Real-time listener for user analyses with pagination limit.
 * Returns an unsubscribe function to be called on component unmount.
 */
export function listenUserAnalyses(userId, callback, limitCount = 30) {
  const q = query(
    collection(db, COLLECTION),
    where('userId', '==', userId),
    orderBy('createdAt', 'desc'),
    limit(limitCount)
  );

  return onSnapshot(q, (snapshot) => {
    const data = snapshot.docs.map((d) => ({
      id: d.id,
      ...d.data(),
      createdAt: d.data().createdAt?.toDate?.()?.toISOString() || new Date().toISOString(),
    }));
    // Pass the instantaneous data to the frontend
    callback(data, null);
  }, (error) => {
    console.error('Snapshot listener error:', error);
    callback(null, error.message);
  });
}
