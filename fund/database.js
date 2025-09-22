const admin = require('firebase-admin');


const firebaseConfig = JSON.parse(typeof __firebase_config !== 'undefined' ? __firebase_config : '{}');
const appId = typeof __app_id !== 'undefined' ? __app_id : 'default-app-id';

let db;


if (Object.keys(firebaseConfig).length > 0) {
  try {
    admin.initializeApp({
      credential: admin.credential.cert(firebaseConfig),
      projectId: firebaseConfig.projectId
    });
    db = admin.firestore();
    console.log("Firestore database connected successfully.");
  } catch (error) {
    console.error("Failed to initialize Firebase Admin SDK:", error);
    db = null; 
  }
} else {
  console.error("Firebase config not found. Database operations will be mocked.");
  db = null;
}

const getFacesCollection = (userId) => {
  if (!db) {
    throw new Error("Database not initialized.");
  }
  return db.collection('artifacts').doc(appId).collection('users').doc(userId).collection('faces');
};

/**
 * Registers or updates a user's face vector in the database.
 * @param {string} userId The unique user ID.
 * @param {string} faceVector The unique facial vector.
 * @returns {Promise<void>} A promise that resolves when the operation is complete.
 */
const registerUserFace = async (userId, faceVector) => {
  if (!db) {
    throw new Error("Database not initialized. Cannot register face.");
  }
  const userFaceRef = getFacesCollection(userId).doc('user_face');
  await userFaceRef.set({
    face_vector: faceVector,
    createdAt: admin.firestore.FieldValue.serverTimestamp()
  });
};

/**
 * 
 * @param {string} userId 
 * @returns {Promise<string|null>} 
    */
const getUserFaceVector = async (userId) => {
  if (!db) {
    throw new Error("Database not initialized. Cannot get face vector.");
  }
  const userFaceRef = getFacesCollection(userId).doc('user_face');
  const doc = await userFaceRef.get();
  if (doc.exists) {
    return doc.data().face_vector;
  }
  return null;
};


module.exports = {
  registerUserFace,
  getUserFaceVector
};

