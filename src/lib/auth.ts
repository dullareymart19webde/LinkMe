import { signInWithEmailAndPassword, createUserWithEmailAndPassword, sendPasswordResetEmail, signOut, User, Auth } from 'firebase/auth';
import { doc, setDoc, getDoc, serverTimestamp, Firestore } from 'firebase/firestore';
import { auth, db, firebaseApp } from './firebase';

export interface SocialLinks {
  facebook?: string;
  instagram?: string;
  tiktok?: string;
  x?: string;
  youtube?: string;
  linkedin?: string;
  github?: string;
  telegram?: string;
  whatsapp?: string;
  customUrl?: string;
}

export interface UserProfile {
  uid: string;
  username: string;
  email: string;
  displayName: string;
  bio: string;
  socials: SocialLinks;
  updatedAt: any;
}

function requireAuth(): Auth {
  if (!auth) throw new Error('Firebase Auth not configured. Set NEXT_PUBLIC_FIREBASE_* env vars.');
  return auth;
}

function requireDb(): Firestore {
  if (!db) throw new Error('Firebase Firestore not configured. Set NEXT_PUBLIC_FIREBASE_* env vars.');
  return db;
}

export async function signUp(email: string, password: string, username: string): Promise<User> {
  const a = requireAuth();
  const userCredential = await createUserWithEmailAndPassword(a, email, password);
  return userCredential.user;
}

export async function signIn(email: string, password: string): Promise<User> {
  const a = requireAuth();
  const userCredential = await signInWithEmailAndPassword(a, email, password);
  return userCredential.user;
}

export async function resetPassword(email: string): Promise<void> {
  const a = requireAuth();
  await sendPasswordResetEmail(a, email);
}

export async function logOut(): Promise<void> {
  const a = requireAuth();
  await signOut(a);
}

export async function saveProfile(userOrUid: User | string, username: string, displayName: string, bio: string, socials: SocialLinks): Promise<void> {
  const uid = typeof userOrUid === 'string' ? userOrUid : userOrUid.uid;
  const email = typeof userOrUid === 'string' ? '' : userOrUid.email;
  const d = requireDb();
  const userRef = doc(d, 'users', uid);
  const usernameRef = doc(d, 'usernames', username);

  await Promise.all([
    setDoc(userRef, {
      uid,
      username,
      email,
      displayName,
      bio,
      socials,
      updatedAt: serverTimestamp(),
    }, { merge: true }),
    setDoc(usernameRef, { uid }, { merge: true }),
  ]);
}

export async function getProfile(userId: string): Promise<UserProfile | null> {
  const d = requireDb();
  const userRef = doc(d, 'users', userId);
  const snap = await getDoc(userRef);
  if (!snap.exists()) return null;
  return { ...snap.data(), uid: snap.id } as UserProfile;
}

export async function getProfileByUsername(username: string): Promise<UserProfile | null> {
  const d = requireDb();
  const usernameRef = doc(d, 'usernames', username);
  const snap = await getDoc(usernameRef);
  if (!snap.exists()) return null;
  const uid = snap.data().uid;
  return getProfile(uid);
}

export async function checkUsernameAvailable(username: string): Promise<boolean> {
  const d = requireDb();
  const usernameRef = doc(d, 'usernames', username);
  const snap = await getDoc(usernameRef);
  return !snap.exists();
}
