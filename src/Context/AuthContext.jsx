import { createContext, useState, useEffect } from "react";
import { onAuthStateChanged, signInWithPopup, signOut } from "firebase/auth";
import { auth, firebaseReady, socialProviders } from "../firebase";
import {
    guestKey,
    legacyAccountKey,
    socialAccountKey,
    mergeGuestIntoAccount,
    migrateLegacySharedStorage,
} from "./guestStorage";

// ترحيل المفاتيح المشتركة القديمة قبل ما أي Provider يقرأ السلة أو المفضلة
migrateLegacySharedStorage();

export const AuthContext = createContext();

export default function AuthContextProvider({ children }) {
    // ✅ Legacy email/password session (demo API) — hydrates synchronously so
    // ProtectedRoute never sees a false "logged out" on refresh
    const [token, setToken] = useState(() => localStorage.getItem("tkn"));
    const [userEmail, setUserEmail] = useState(() => localStorage.getItem("user_email"));

    // ✅ Social session (Firebase) — resolved asynchronously on first load
    const [socialUser, setSocialUser] = useState(null);
    const [socialReady, setSocialReady] = useState(!firebaseReady);

    useEffect(() => {
        if (!auth) return undefined;
        return onAuthStateChanged(auth, (user) => {
            if (user) {
                // دمج سلة ومفضلة الضيف في الحساب الاجتماعي قبل ما الجلسة
                // تبقى نشطة، فالسلة اللي تتقرأ بعدها تبقى المدموجة.
                // مفاتيح الضيف بتفضى بعد الدمج، فتكرار النداء ما بيكررش حاجة.
                mergeGuestIntoAccount({
                    cartKey: socialAccountKey("cart", user.uid),
                    wishlistKey: socialAccountKey("wishlist", user.uid),
                });
            }
            setSocialUser(user);
            setSocialReady(true);
        });
    }, []);

    // ✅ Login — دمج بيانات الضيف في الحساب الأول، وبعدين تفعيل الجلسة
    function login(userToken, email) {
        // لو فيه جلسة اجتماعية نشطة فهي الهوية الفعلية، والدمج يروح لها
        const target = socialUser
            ? {
                cartKey: socialAccountKey("cart", socialUser.uid),
                wishlistKey: socialAccountKey("wishlist", socialUser.uid),
            }
            : {
                cartKey: legacyAccountKey("cart", email),
                wishlistKey: legacyAccountKey("wishlist", email),
            };
        mergeGuestIntoAccount(target);
        localStorage.setItem("tkn", userToken);
        localStorage.setItem("user_email", email);
        setToken(userToken);
        setUserEmail(email);
    }

    // ✅ Social login — verified by Firebase, never by decoding anything locally.
    // الدمج بيحصل في onAuthStateChanged قبل تفعيل الجلسة.
    async function socialSignIn(providerLabel) {
        if (!auth) {
            const err = new Error("Social sign-in is not configured yet");
            err.code = "auth/not-configured";
            throw err;
        }
        const Provider = socialProviders[providerLabel];
        const credential = await signInWithPopup(auth, new Provider());
        return credential.user;
    }

    // ✅ Logout — امسح الإيميل مع التوكن، واخرج من Firebase لو الجلسة سوشيال.
    // سلة ومفضلة الحساب بتفضل محفوظة تحت مفاتيحه، والضيف بيبدأ بمفاتيحه الفاضية.
    function logout() {
        localStorage.removeItem("tkn");
        localStorage.removeItem("user_email");
        setToken(null);
        setUserEmail(null);
        if (auth && socialUser) {
            signOut(auth).catch(() => {});
        }
        setSocialUser(null);
    }

    const mode = socialUser ? "social" : token ? "legacy" : null;

    // ✅ مفاتيح تخزين معزولة لكل هوية: الضيف له مفاتيحه، حساب الإيميل مفاتيحه
    // مرتبطة بإيميله، والحساب الاجتماعي بالـ UID الموثّق من Firebase.
    function storageKey(kind) {
        if (mode === "social") return socialAccountKey(kind, socialUser.uid);
        if (mode === "legacy") return legacyAccountKey(kind, userEmail);
        if (kind === "cart" || kind === "wishlist") return guestKey(kind);
        return null;
    }

    const isAuthenticated = mode !== null;
    // Only wait for Firebase when there is no legacy session to show.
    // أثناء الانتظار الإضافة للسلة/المفضلة مقفولة (في الـ Providers) عشان
    // مفيش عنصر يتحط في سلة الضيف وبعدين يضيع أو يتكرر وقت الدمج.
    const authPending = !token && firebaseReady && !socialReady;

    const displayName = socialUser?.displayName || null;
    const activeEmail = socialUser?.email || userEmail;

    return (
        <AuthContext.Provider
            value={{
                token,
                userEmail,
                socialUser,
                mode,
                isAuthenticated,
                authPending,
                displayName,
                activeEmail,
                storageKey,
                login,
                socialSignIn,
                logout,
            }}
        >
            {children}
        </AuthContext.Provider>
    );
}
