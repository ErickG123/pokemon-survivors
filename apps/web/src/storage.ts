import {
  newProfile,
  validateProfile,
  type Profile,
} from "../../../packages/contracts/src/index";
function db(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open("expeditions", 1);
    req.onupgradeneeded = () => req.result.createObjectStore("profile");
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}
export async function loadProfile(): Promise<Profile> {
  const d = await db();
  return new Promise((resolve, reject) => {
    const tx = d.transaction("profile", "readonly"),
      store = tx.objectStore("profile");
    const req = store.get("local"),
      backup = store.get("backup");
    let current: unknown, previous: unknown;
    req.onsuccess = () => {
      current = req.result;
    };
    backup.onsuccess = () => {
      previous = backup.result;
    };
    tx.oncomplete = () => {
      d.close();
      try {
        resolve(current ? validateProfile(current) : newProfile());
      } catch (e) {
        try {
          if (!previous) throw e;
          resolve(validateProfile(previous));
        } catch {
          reject(e);
        }
      }
    };
    tx.onerror = () => {
      d.close();
      reject(tx.error);
    };
  });
}
export async function saveProfile(p: Profile) {
  const valid = validateProfile(p),
    d = await db();
  return new Promise<void>((resolve, reject) => {
    const tx = d.transaction("profile", "readwrite"),
      store = tx.objectStore("profile"),
      old = store.get("local");
    old.onsuccess = () => {
      if (old.result) {
        try {
          store.put(validateProfile(old.result), "backup");
        } catch {
          /* Keep last valid backup */
        }
      }
      store.put(valid, "local");
    };
    tx.oncomplete = () => {
      d.close();
      resolve();
    };
    tx.onerror = () => {
      d.close();
      reject(tx.error);
    };
  });
}
