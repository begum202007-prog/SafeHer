import { initializeApp } from 'firebase/app';
import {
  getAuth,
  GoogleAuthProvider,
  signInWithPopup,
  signOut,
  type User,
} from 'firebase/auth';
import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocFromServer,
  getFirestore,
  limit,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  type Timestamp,
  type Unsubscribe,
} from 'firebase/firestore';
import firebaseConfig from '../firebase-applet-config.json';
import {
  BLUEPRINT_CONSTRAINTS,
  type EmergencyContact,
  type LanguageCode,
  type SosHistoryEntry,
  type SosStatus,
  type SosTriggerType,
  type UserProfile,
} from './types';

const app = initializeApp(firebaseConfig);
export const db = getFirestore(app, firebaseConfig.firestoreDatabaseId);
export const auth = getAuth(app);
const googleProvider = new GoogleAuthProvider();
googleProvider.setCustomParameters({ prompt: 'select_account' });

export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

export interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
    isAnonymous?: boolean | null;
    tenantId?: string | null;
    providerInfo?: {
      providerId?: string | null;
      email?: string | null;
    }[];
  };
}

export function handleFirestoreError(
  error: unknown,
  operationType: OperationType,
  path: string | null,
): never {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid,
      email: auth.currentUser?.email,
      emailVerified: auth.currentUser?.emailVerified,
      isAnonymous: auth.currentUser?.isAnonymous,
      tenantId: auth.currentUser?.tenantId,
      providerInfo:
        auth.currentUser?.providerData?.map((provider) => ({
          providerId: provider.providerId,
          email: provider.email,
        })) || [],
    },
    operationType,
    path,
  };
  console.error('Firestore Error: ', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

export async function testConnection(): Promise<boolean> {
  try {
    await getDocFromServer(doc(db, 'test', 'connection'));
    return true;
  } catch (error) {
    if (error instanceof Error && error.message.includes('the client is offline')) {
      console.error('Please check your Firebase configuration. Firestore client is offline.');
      return false;
    }
    return true;
  }
}

void testConnection();

export async function signInWithGoogle(): Promise<User> {
  const cred = await signInWithPopup(auth, googleProvider);
  return cred.user;
}

export async function logoutUser(): Promise<void> {
  await signOut(auth);
}

function clampString(value: string, max: number): string {
  return value.trim().slice(0, max);
}

export async function ensureUserProfile(
  user: User,
  fallbackLang: LanguageCode,
): Promise<UserProfile> {
  const path = `users/${user.uid}`;
  const ref = doc(db, 'users', user.uid);
  try {
    const snap = await getDoc(ref);
    if (snap.exists()) {
      return snap.data() as UserProfile;
    }
    const newProfile: UserProfile = {
      uid: user.uid,
      displayName: clampString(user.displayName || user.email?.split('@')[0] || 'WomenSafe User', BLUEPRINT_CONSTRAINTS.DISPLAY_NAME_MAX),
      email: clampString(user.email || '', BLUEPRINT_CONSTRAINTS.EMAIL_MAX),
      phone: '',
      bloodGroup: '',
      address: '',
      medicalNotes: '',
      preferredLanguage: fallbackLang,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    };
    await setDoc(ref, newProfile);
    return newProfile;
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function saveUserProfile(
  uid: string,
  updates: Pick<UserProfile, 'displayName' | 'email' | 'phone' | 'bloodGroup' | 'address' | 'medicalNotes' | 'preferredLanguage'>,
): Promise<void> {
  const path = `users/${uid}`;
  const ref = doc(db, 'users', uid);
  try {
    await updateDoc(ref, {
      displayName: clampString(updates.displayName || 'WomenSafe User', BLUEPRINT_CONSTRAINTS.DISPLAY_NAME_MAX),
      email: clampString(updates.email || '', BLUEPRINT_CONSTRAINTS.EMAIL_MAX),
      phone: clampString(updates.phone || '', BLUEPRINT_CONSTRAINTS.PHONE_MAX),
      bloodGroup: clampString(updates.bloodGroup || '', BLUEPRINT_CONSTRAINTS.BLOOD_GROUP_MAX),
      address: clampString(updates.address || '', BLUEPRINT_CONSTRAINTS.ADDRESS_MAX),
      medicalNotes: clampString(updates.medicalNotes || '', BLUEPRINT_CONSTRAINTS.MEDICAL_NOTES_MAX),
      preferredLanguage: updates.preferredLanguage,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export function subscribeUserContacts(
  uid: string,
  onData: (contacts: EmergencyContact[]) => void,
): Unsubscribe {
  const path = `users/${uid}/contacts`;
  const q = query(
    collection(db, 'users', uid, 'contacts'),
    where('ownerId', '==', uid),
    limit(50),
  );
  return onSnapshot(
    q,
    (snapshot) => {
      const list: EmergencyContact[] = snapshot.docs.map((d) => ({
        ...(d.data() as Omit<EmergencyContact, 'id'>),
        id: d.id,
      }));
      list.sort((a, b) => Number(b.isPrimary) - Number(a.isPrimary) || a.name.localeCompare(b.name));
      onData(list);
    },
    (error) => {
      handleFirestoreError(error, OperationType.LIST, path);
    },
  );
}

export async function upsertContactInFirestore(
  uid: string,
  contactId: string | null,
  input: { name: string; phone: string; relation: string; isPrimary: boolean },
): Promise<string> {
  const cleanName = clampString(input.name, BLUEPRINT_CONSTRAINTS.CONTACT_NAME_MAX);
  const cleanPhone = clampString(input.phone, BLUEPRINT_CONSTRAINTS.PHONE_MAX);
  const cleanRelation = clampString(input.relation, BLUEPRINT_CONSTRAINTS.CONTACT_RELATION_MAX);

  if (!cleanName || !BLUEPRINT_CONSTRAINTS.PHONE_REGEX.test(cleanPhone)) {
    throw new Error('Invalid contact name or phone number.');
  }

  if (contactId) {
    const path = `users/${uid}/contacts/${contactId}`;
    try {
      await updateDoc(doc(db, 'users', uid, 'contacts', contactId), {
        name: cleanName,
        phone: cleanPhone,
        relation: cleanRelation,
        isPrimary: Boolean(input.isPrimary),
        updatedAt: serverTimestamp(),
      });
      return contactId;
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, path);
    }
  } else {
    const newId = `c_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
    const path = `users/${uid}/contacts/${newId}`;
    try {
      await setDoc(doc(db, 'users', uid, 'contacts', newId), {
        ownerId: uid,
        name: cleanName,
        phone: cleanPhone,
        relation: cleanRelation,
        isPrimary: Boolean(input.isPrimary),
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      return newId;
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, path);
    }
  }
}

export async function deleteContactInFirestore(uid: string, contactId: string): Promise<void> {
  const path = `users/${uid}/contacts/${contactId}`;
  try {
    await deleteDoc(doc(db, 'users', uid, 'contacts', contactId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export function subscribeSosHistory(
  uid: string,
  onData: (entries: SosHistoryEntry[]) => void,
): Unsubscribe {
  const path = `users/${uid}/sosHistory`;
  const q = query(
    collection(db, 'users', uid, 'sosHistory'),
    where('ownerId', '==', uid),
    orderBy('createdAt', 'desc'),
    limit(50),
  );
  return onSnapshot(
    q,
    (snapshot) => {
      const list: SosHistoryEntry[] = snapshot.docs.map((d) => {
        const data = d.data();
        const ts = data.createdAt as Timestamp | undefined;
        return {
          id: d.id,
          ownerId: String(data.ownerId || uid),
          hasGps: Boolean(data.hasGps),
          latitude: Number(data.latitude || 0),
          longitude: Number(data.longitude || 0),
          accuracy: Number(data.accuracy || 0),
          mapsUrl: String(data.mapsUrl || ''),
          message: String(data.message || ''),
          contactCount: Number(data.contactCount || 0),
          triggerType: (data.triggerType as SosTriggerType) || 'sos_button',
          status: (data.status as SosStatus) || 'prepared',
          createdAtMs: ts && typeof ts.toMillis === 'function' ? ts.toMillis() : Date.now(),
          createdAt: data.createdAt,
          updatedAt: data.updatedAt,
        };
      });
      onData(list);
    },
    (error) => {
      handleFirestoreError(error, OperationType.LIST, path);
    },
  );
}

export async function createSosHistoryInFirestore(
  uid: string,
  entry: Omit<SosHistoryEntry, 'id' | 'ownerId' | 'createdAtMs' | 'createdAt' | 'updatedAt'>,
): Promise<string> {
  const newId = `sos_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
  const path = `users/${uid}/sosHistory/${newId}`;
  try {
    await setDoc(doc(db, 'users', uid, 'sosHistory', newId), {
      ownerId: uid,
      hasGps: Boolean(entry.hasGps),
      latitude: Number(entry.latitude || 0),
      longitude: Number(entry.longitude || 0),
      accuracy: Number(entry.accuracy || 0),
      mapsUrl: clampString(entry.mapsUrl || '', BLUEPRINT_CONSTRAINTS.MAPS_URL_MAX),
      message: clampString(entry.message || 'SOS Emergency Alert', BLUEPRINT_CONSTRAINTS.SOS_MESSAGE_MAX),
      contactCount: Math.max(0, Math.min(500, Math.floor(entry.contactCount || 0))),
      triggerType: entry.triggerType,
      status: entry.status,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    return newId;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function updateSosHistoryStatusInFirestore(
  uid: string,
  alertId: string,
  status: SosStatus,
  contactCount: number,
): Promise<void> {
  const path = `users/${uid}/sosHistory/${alertId}`;
  try {
    await updateDoc(doc(db, 'users', uid, 'sosHistory', alertId), {
      status,
      contactCount: Math.max(0, Math.min(500, Math.floor(contactCount))),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function deleteSosHistoryInFirestore(uid: string, alertId: string): Promise<void> {
  const path = `users/${uid}/sosHistory/${alertId}`;
  try {
    await deleteDoc(doc(db, 'users', uid, 'sosHistory', alertId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}
