const DB_NAME = "CryptoDB";
const DB_VERSION = 1;
const STORE_NAME = "cryptocurrencies";

export const initializeDB = () => {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, DB_VERSION);

    request.onerror = () => reject(request.error);
    request.onsuccess = () => resolve(request.result);

    request.onupgradeneeded = (event) => {
      const db = event.target.result;

      if (!db.objectStoreNames.contains(STORE_NAME)) {
        const store = db.createObjectStore(STORE_NAME, { keyPath: "id" });
        store.createIndex("rank", "rank", { unique: false });
      }
    };
  });
};

export const getCryptoData = (start, limit) => {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME);

    request.onerror = () => reject(request.error);

    request.onsuccess = () => {
      const db = request.result;
      const transaction = db.transaction([STORE_NAME], "readonly");
      const store = transaction.objectStore(STORE_NAME);
      const index = store.index("rank");
      const results = [];
      let advanced = false;

      const range = IDBKeyRange.lowerBound(start);

      index.openCursor(range).onsuccess = (event) => {
        const cursor = event.target.result;

        if (cursor && results.length < limit) {
          if (advanced || cursor.value.rank >= start) {
            advanced = true;
            results.push(cursor.value);
          }
          cursor.continue();
        } else {
          resolve(results);
        }
      };

      index.openCursor(range).onerror = () => reject("Error fetching data");
    };
  });
};

export const storeCryptoData = (data) => {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME);

    request.onerror = () => reject(request.error);

    request.onsuccess = () => {
      const db = request.result;
      const transaction = db.transaction([STORE_NAME], "readwrite");
      const store = transaction.objectStore(STORE_NAME);

      data.forEach((item) => {
        store.put(item);
      });

      transaction.oncomplete = () => resolve();
      transaction.onerror = () => reject(transaction.error);
    };
  });
};
