const DB_NAME = 'speech-watermarking-cache'
const STORE_NAME = 'files'
const DB_VERSION = 1

function openDatabase() {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, DB_VERSION)
    request.onupgradeneeded = () => request.result.createObjectStore(STORE_NAME)
    request.onsuccess = () => resolve(request.result)
    request.onerror = () => reject(request.error)
  })
}

export async function saveCachedFile(key, file) {
  try {
    const db = await openDatabase()
    await new Promise((resolve, reject) => {
      const transaction = db.transaction(STORE_NAME, 'readwrite')
      transaction.objectStore(STORE_NAME).put({
        name: file.name,
        type: file.type,
        lastModified: file.lastModified,
        blob: file
      }, key)
      transaction.oncomplete = resolve
      transaction.onerror = () => reject(transaction.error)
    })
    db.close()
  } catch (error) {
    console.warn('无法保存本地音频缓存', error)
  }
}

export async function loadCachedFile(key) {
  try {
    const db = await openDatabase()
    const item = await new Promise((resolve, reject) => {
      const request = db.transaction(STORE_NAME, 'readonly').objectStore(STORE_NAME).get(key)
      request.onsuccess = () => resolve(request.result)
      request.onerror = () => reject(request.error)
    })
    db.close()
    if (!item) return null
    return new File([item.blob], item.name, { type: item.type, lastModified: item.lastModified })
  } catch (error) {
    console.warn('无法读取本地音频缓存', error)
    return null
  }
}

export async function clearCachedFiles() {
  try {
    const db = await openDatabase()
    await new Promise((resolve, reject) => {
      const transaction = db.transaction(STORE_NAME, 'readwrite')
      transaction.objectStore(STORE_NAME).clear()
      transaction.oncomplete = resolve
      transaction.onerror = () => reject(transaction.error)
    })
    db.close()
  } catch (error) {
    console.warn('无法清除本地音频缓存', error)
  }
  localStorage.removeItem('speech-watermarking-settings')
}
