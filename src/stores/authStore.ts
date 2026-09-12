import { defineStore } from 'pinia';
import { ref, computed } from 'vue';
import {
  User,
  onAuthStateChanged,
  signInAnonymously,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signOut,
  updateProfile,
  signInWithPopup
} from 'firebase/auth';
import { doc, getDoc, setDoc } from 'firebase/firestore';
import { auth, db, googleProvider } from '@/firebase/config';

export const useAuthStore = defineStore('auth', () => {
  const user = ref<User | null>(null);
  const userProfile = ref<{ displayName: string; email: string; avatarUrl: string; shopName: string } | null>(null);
  const isLoading = ref(true);
  const authError = ref<string | null>(null);

  const isAuthenticated = computed(() => !!user.value);
  const isAnonymous = computed(() => user.value?.isAnonymous ?? false);
  const userDisplayName = computed(() => {
    if (userProfile.value?.displayName) return userProfile.value.displayName;
    if (user.value?.displayName) return user.value.displayName;
    if (user.value?.email) return user.value.email.split('@')[0];
    return 'Admin Shop';
  });
  const userAvatar = computed(() => {
    if (userProfile.value?.avatarUrl) return userProfile.value.avatarUrl;
    if (user.value?.photoURL) return user.value.photoURL;
    return 'https://lh3.googleusercontent.com/aida-public/AB6AXuDzQFI4tFa79PfOo7_xXxbsOC7g1GLXLDsLDFunN9vsVUuftwlTA1sCGafmClNCoW9J4hawNG2zcm6-_PcxNRuBApjrdshM8WIxpwXH7yNQEEh1gCL-CsnW-vsA6A700UB8aT5zGOAwLmMx3qHhM203ZOhp3iHQH2X45mfN96NhF3oWxlITeSn8Y-ReQ6qfxFnuw0ecLjCNURb4XwbWwxx4l5NK_Mwa6agzQXNnUC-41gHJWX9d3oZ_GvR9bJmBHC3AS6giQcAxw5g';
  });

  // Initialize Auth Listener
  function initAuth() {
    return new Promise<void>((resolve) => {
      onAuthStateChanged(auth, async (currentUser) => {
        user.value = currentUser;
        if (currentUser) {
          await fetchUserProfile(currentUser.uid);
        } else {
          userProfile.value = null;
        }
        isLoading.value = false;
        resolve();
      });
    });
  }

  async function fetchUserProfile(uid: string) {
    try {
      const docRef = doc(db, 'users', uid);
      const snap = await getDoc(docRef);
      if (snap.exists()) {
        userProfile.value = snap.data() as any;
      } else {
        // Default profile for new user
        const defaultProfile = {
          displayName: user.value?.displayName || 'Admin Shop',
          email: user.value?.email || '',
          avatarUrl: user.value?.photoURL || 'https://lh3.googleusercontent.com/aida-public/AB6AXuDzQFI4tFa79PfOo7_xXxbsOC7g1GLXLDsLDFunN9vsVUuftwlTA1sCGafmClNCoW9J4hawNG2zcm6-_PcxNRuBApjrdshM8WIxpwXH7yNQEEh1gCL-CsnW-vsA6A700UB8aT5zGOAwLmMx3qHhM203ZOhp3iHQH2X45mfN96NhF3oWxlITeSn8Y-ReQ6qfxFnuw0ecLjCNURb4XwbWwxx4l5NK_Mwa6agzQXNnUC-41gHJWX9d3oZ_GvR9bJmBHC3AS6giQcAxw5g',
          shopName: 'Minimalist Shop'
        };
        await setDoc(docRef, defaultProfile, { merge: true });
        userProfile.value = defaultProfile;
      }
    } catch (e) {
      console.warn('Error fetching user profile:', e);
    }
  }

  async function loginAnonymous() {
    authError.value = null;
    isLoading.value = true;
    try {
      const res = await signInAnonymously(auth);
      user.value = res.user;
    } catch (err: any) {
      authError.value = err.message || 'Khởi tạo phiên làm việc thất bại';
    } finally {
      isLoading.value = false;
    }
  }

  async function loginWithEmail(e: string, p: string) {
    authError.value = null;
    isLoading.value = true;
    try {
      const res = await signInWithEmailAndPassword(auth, e, p);
      user.value = res.user;
      await fetchUserProfile(res.user.uid);
    } catch (err: any) {
      authError.value = 'Mật khẩu hoặc Email không đúng: ' + (err.message || '');
      throw err;
    } finally {
      isLoading.value = false;
    }
  }

  async function registerWithEmail(e: string, p: string, name: string) {
    authError.value = null;
    isLoading.value = true;
    try {
      const res = await createUserWithEmailAndPassword(auth, e, p);
      await updateProfile(res.user, { displayName: name });
      user.value = res.user;
      const prof = {
        displayName: name,
        email: e,
        avatarUrl: 'https://lh3.googleusercontent.com/aida-public/AB6AXuDzQFI4tFa79PfOo7_xXxbsOC7g1GLXLDsLDFunN9vsVUuftwlTA1sCGafmClNCoW9J4hawNG2zcm6-_PcxNRuBApjrdshM8WIxpwXH7yNQEEh1gCL-CsnW-vsA6A700UB8aT5zGOAwLmMx3qHhM203ZOhp3iHQH2X45mfN96NhF3oWxlITeSn8Y-ReQ6qfxFnuw0ecLjCNURb4XwbWwxx4l5NK_Mwa6agzQXNnUC-41gHJWX9d3oZ_GvR9bJmBHC3AS6giQcAxw5g',
        shopName: 'Minimalist Shop'
      };
      await setDoc(doc(db, 'users', res.user.uid), prof);
      userProfile.value = prof;
    } catch (err: any) {
      authError.value = err.message || 'Đăng ký thất bại';
      throw err;
    } finally {
      isLoading.value = false;
    }
  }

  async function loginWithGoogle() {
    authError.value = null;
    try {
      const res = await signInWithPopup(auth, googleProvider);
      user.value = res.user;
      await fetchUserProfile(res.user.uid);
    } catch (err: any) {
      authError.value = err.message || 'Đăng nhập Google thất bại';
    }
  }

  async function logout() {
    try {
      await signOut(auth);
      user.value = null;
      userProfile.value = null;
    } catch (err: any) {
      console.error('Logout error:', err);
    }
  }

  async function updateUserProfileData(data: Partial<{ displayName: string; shopName: string; avatarUrl: string }>) {
    if (!user.value) return;
    const uid = user.value.uid;
    const updated = { ...userProfile.value, ...data };
    userProfile.value = updated as any;
    await setDoc(doc(db, 'users', uid), updated, { merge: true });
  }

  return {
    user,
    userProfile,
    isLoading,
    authError,
    isAuthenticated,
    isAnonymous,
    userDisplayName,
    userAvatar,
    initAuth,
    loginAnonymous,
    loginWithEmail,
    registerWithEmail,
    loginWithGoogle,
    logout,
    updateUserProfileData
  };
});
