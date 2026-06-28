// Mock / Client Firebase bridge
export const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY || "mock-key",
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN || "luxury-hotel.firebaseapp.com",
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID || "luxury-hotel"
};

export const initializeFirebase = () => {
  console.log("Firebase client initialized with config:", firebaseConfig.projectId);
};
