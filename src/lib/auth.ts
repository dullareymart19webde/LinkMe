import {
  createUserWithEmailAndPassword,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signOut,
  type Auth,
  type User,
} from 'firebase/auth';
import {
  deleteDoc,
  doc,
  getDoc,
  runTransaction,
  serverTimestamp,
  setDoc,
  type Firestore,
} from 'firebase/firestore';
import { auth, db, firebaseReady } from './firebase';
import { SOCIAL_KEYS, type SocialLinks, type SocialKey, type UserProfile } from './types';

export type { SocialLinks, SocialKey, UserProfile };

function requireAuth(): Auth {
  if (!auth) throw new Error('Firebase Auth not configured. Set NEXT_PUBLIC_FIREBASE_* env vars.');
  return auth;
}

function requireDb(): Firestore {
  if (!db) throw new Error('Firebase Firestore not configured. Set NEXT_PUBLIC_FIREBASE_* env vars.');
  return db;
}

/** Strips keys whose value is empty so we never persist `{ facebook: '' }`. */
function cleanSocials(socials: SocialLinks | undefined | null): SocialLinks {
  const out: SocialLinks = {};
  if (!socials) return out;
  for (const key of SOCIAL_KEYS) {
    const value = socials[key];
    if (typeof value === 'string' && value.trim().length > 0) out[key] = value.trim();
  }
  return out;
}

function toProfile(uid: string, data: Record<string, unknown>): UserProfile {
  return {
    uid,
    username: typeof data.username === 'string' ? data.username : '',
    email: typeof data.email === 'string' ? data.email : '',
    displayName: typeof data.displayName === 'string' ? data.displayName : '',
    bio: typeof data.bio === 'string' ? data.bio : '',
    socials: cleanSocials(data.socials as SocialLinks | undefined),
    updatedAt: data.updatedAt,
  };
}

export async function signUp(
  email: string,
  password: string,
  username: string,
  profile?: { displayName?: string; bio?: string },
): Promise<User> {
  const a = requireAuth();
  const d = requireDb();

  // Reserve the username BEFORE creating the account so a taken handle is
  // rejected instead of silently hijacking an existing mapping.
  const usernameRef = doc(d, 'usernames', username);
  const taken = await getDoc(usernameRef);
  if (taken.exists()) {
    throw new Error('That username is already taken. Pick another one.');
  }

  let credential;
  try {
    credential = await createUserWithEmailAndPassword(a, email, password);
  } catch (err) {
    throw err;
  }

  const user = credential.user;
  try {
    await runTransaction(d, async (tx) => {
      const fresh = await tx.get(usernameRef);
      if (fresh.exists() && fresh.data()?.uid !== user.uid) {
        throw new Error('That username is already taken. Pick another one.');
      }
      tx.set(usernameRef, { uid: user.uid, createdAt: serverTimestamp() });
      tx.set(
        doc(d, 'users', user.uid),
        {
          uid: user.uid,
          username,
          email: user.email ?? email,
          displayName: profile?.displayName?.trim() || '',
          bio: profile?.bio?.trim() || '',
          socials: {},
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        },
        { merge: true },
      );
    });
  } catch (err) {
    // Roll back the orphaned auth account so a retry can reuse the email.
    await user.delete().catch(() => {});
    throw err;
  }

  return user;
}

export async function signIn(email: string, password: string): Promise<User> {
  const a = requireAuth();
  const credential = await signInWithEmailAndPassword(a, email, password);
  return credential.user;
}

export async function resetPassword(email: string): Promise<void> {
  const a = requireAuth();
  await sendPasswordResetEmail(a, email);
}

export async function logOut(): Promise<void> {
  const a = requireAuth();
  await signOut(a);
}

/**
 * Writes the profile. `email` is preserved from the stored document when the
 * caller passes a uid, so saving from the dashboard never blanks it.
 */
export async function saveProfile(
  userOrUid: User | string,
  username: string,
  displayName: string,
  bio: string,
  socials: SocialLinks,
): Promise<void> {
  const uid = typeof userOrUid === 'string' ? userOrUid : userOrUid.uid;
  const d = requireDb();
  const userRef = doc(d, 'users', uid);

  const existing = await getDoc(userRef);
  const previous = existing.exists() ? toProfile(uid, existing.data() as Record<string, unknown>) : null;
  const email = typeof userOrUid === 'string' ? (previous?.email ?? '') : (userOrUid.email ?? previous?.email ?? '');

  const next = {
    uid,
    username,
    email,
    displayName: displayName.trim(),
    bio: bio.trim(),
    socials: cleanSocials(socials),
    updatedAt: serverTimestamp(),
  };

  await Promise.all([
    setDoc(userRef, next, { merge: true }),
    setDoc(doc(d, 'usernames', username), { uid }, { merge: true }),
  ]);
}

export async function getProfile(userId: string): Promise<UserProfile | null> {
  const d = requireDb();
  const snap = await getDoc(doc(d, 'users', userId));
  if (!snap.exists()) return null;
  return toProfile(snap.id, snap.data() as Record<string, unknown>);
}

export async function getProfileByUsername(username: string): Promise<UserProfile | null> {
  const d = requireDb();
  const snap = await getDoc(doc(d, 'usernames', username));
  if (!snap.exists()) return null;
  const uid = snap.data()?.uid;
  if (typeof uid !== 'string' || !uid) return null;
  return getProfile(uid);
}

export async function checkUsernameAvailable(username: string): Promise<boolean> {
  const d = requireDb();
  const snap = await getDoc(doc(d, 'usernames', username));
  return !snap.exists();
}

/** Removes a single social link, leaving the rest of the profile intact. */
export async function removeSocial(userUid: string, key: SocialKey): Promise<void> {
  const d = requireDb();
  const userRef = doc(d, 'users', userUid);
  const snap = await getDoc(userRef);
  if (!snap.exists()) return;
  const profile = toProfile(snap.id, snap.data() as Record<string, unknown>);
  const socials = cleanSocials(profile.socials);
  delete socials[key];
  await setDoc(
    userRef,
    { uid: snap.id, username: profile.username, socials, updatedAt: serverTimestamp() },
    { merge: true },
  );
}

/** Deletes the username reservation for a user (used when they rename away). */
export async function releaseUsername(username: string): Promise<void> {
  const d = requireDb();
  await deleteDoc(doc(d, 'usernames', username));
}

export { firebaseReady };