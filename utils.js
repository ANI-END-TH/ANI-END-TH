import { 
    initializeApp 
} from "https://www.gstatic.com/firebasejs/11.6.1/firebase-app.js";
import { 
    getAuth, signInAnonymously, onAuthStateChanged, signInWithCustomToken 
} from "https://www.gstatic.com/firebasejs/11.6.1/firebase-auth.js";
import { 
    getFirestore, collection, setLogLevel,
    initializeFirestore, CACHE_SIZE_UNLIMITED
} from "https://www.gstatic.com/firebasejs/11.6.1/firebase-firestore.js";

// (*** จำลอง Firebase Config ที่ถูกย้ายมาจากทุกไฟล์ ***)
const firebaseConfig = {
    apiKey: "AIzaSyDVXZUnw5oiTLqCG00GYdtPTwzOubCSe1o",
    authDomain: "ani-end-94710.firebaseapp.com",
    projectId: "ani-end-94710",
    storageBucket: "ani-end-94710.firebasestorage.app",
    messagingSenderId: "374608108501",
    appId: "1:374608108501:web:19a4767c41a020bfb03b5c",
    measurementId: "G-VZM1XTPMYL"
};

const appId = firebaseConfig.projectId;

// Export ตัวแปรหลักที่โค้ดส่วนอื่นต้องการ
export let db = null;
export let auth = null;
export let userId = null;

// --- Utility Functions ---

export function normalizeThai(text) {
    if (typeof text !== 'string') return text;
    let normalized = text.normalize('NFC'); 
    normalized = normalized.replace(/\u0E4D\u0E32/g, '\u0E33');
    return normalized; 
}

export function formatDateTime(timestamp) {
    if (!timestamp || !timestamp.toDate) return 'N/A';
    const date = timestamp.toDate();
    return date.toLocaleTimeString('th-TH', { 
        hour: '2-digit', 
        minute: '2-digit' 
    }) + ' น.';
}

export function formatTimestamp(timestamp) {
    if (!timestamp || !timestamp.toDate) return '-';
    const date = timestamp.toDate();
    const d = date.getDate().toString().padStart(2, '0');
    const m = (date.getMonth() + 1).toString().padStart(2, '0');
    const y = date.getFullYear().toString().slice(-2);
    return `${d}/${m}/${y}`;
}

export function getCollectionRef(collectionName) {
    if (!db) throw new Error("Firestore not initialized.");
    return collection(db, `artifacts/${appId}/public/data/${collectionName}`);
}

export function getHistoryCollectionRef() {
    if (!db) throw new Error("Firestore not initialized.");
    if (!userId) throw new Error("User not authenticated.");
    return collection(db, `artifacts/${appId}/users/${userId}/viewHistory`);
}

// --- Initialization ---

async function signIn() {
    try {
        // Fallback to anonymous sign-in
        await signInAnonymously(auth);
    } catch (error) {
        console.error("Sign In Error:", error);
    }
}

/**
 * @param {function(string): Promise<void>} onUserAuthenticated Callback with userId
 */
export function initializeFirebase(onUserAuthenticated) {
    try {
        const app = initializeApp(firebaseConfig); 
        auth = getAuth(app);
        setLogLevel('Debug'); 

        try {
            // เปิดใช้งาน Offline Persistence
            db = initializeFirestore(app, {
                cacheSizeBytes: CACHE_SIZE_UNLIMITED
            });
            console.log("Firebase Offline Persistence enabled.");
        } catch (err) {
            if (!db) db = getFirestore(app); 
            console.warn("Could not enable persistence. Falling back to in-memory cache:", err.code);
        }

        onAuthStateChanged(auth, async (user) => {
            if (user) {
                userId = user.uid;
                console.log("User Authenticated:", userId);
                if (typeof onUserAuthenticated === 'function') {
                    await onUserAuthenticated(userId);
                }
            } else {
                console.log("No user signed in. Attempting sign in...");
                // ไม่ให้หน้า Admin พยายามล็อกอินแบบ Anonymous
                if (window.location.pathname.includes('/admin.html') === false) { 
                    await signIn();
                } 
            }
        });

    } catch (error) {
        console.error("Firebase Initialization Error:", error);
    }
}