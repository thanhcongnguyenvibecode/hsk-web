import { $ } from './ui.js';
import { updateAccountMenu } from './account-menu.js';
import { LEVELS, levelOf } from './data.js';
import { today } from './srs.js';
import {
  S, G, X, D, cfg, meta, dirty, saveLocal, useAccount, onLocalChange,
  mergeCards, mergeWordBook, mergeDialogue, mergeMeta, newerCard, newerWord, hasNewerMeta
} from './store.js';

const SDK = 'https://www.gstatic.com/firebasejs/10.14.1/';
const KEYS = ['meta', ...LEVELS.map(level => 'L' + level), 'G', 'X', 'D'];
const LOCAL = 'Chỉ lưu trên máy này';
let connection;
let timer;

// The main app shows sync state in its header and account menu; other pages (the island quiz) pass their own.
const shellUi = {
  setSync(state, text) {
    $('#sync').className = 'sync ' + state;
    $('#syncTx').textContent = text;
    $('#account-button').dataset.syncState = state || 'local';
  },
  account: updateAccountMenu
};
let ui = shellUi;
const setSync = (state, text) => ui.setSync(state, text);
let signInWithIdToken = () => Promise.reject(new Error('sync not started'));

// Signs in with a Google ID token obtained elsewhere (the desktop island signs in through the system
// browser because Google refuses sign-in inside embedded web views).
export const signInWithGoogleIdToken = idToken => signInWithIdToken(idToken);

export function loadAuthSDK() {
  return Promise.all([import(SDK + 'firebase-app.js'), import(SDK + 'firebase-auth.js')]);
}

function schedule(delay) {
  clearTimeout(timer);
  if (connection) timer = setTimeout(() => synchronize(connection), delay);
}

function requestPull() {
  if (!connection) return;
  connection.needsPull = true;
  schedule(0);
}

function firestoreAdapter(sdk, app, uid) {
  const firestore = sdk.getFirestore(app);
  return {
    doc(path) {
      const doc = sdk.doc(firestore, 'users/' + uid + '/' + path);
      return {
        async get() {
          const snap = await sdk.getDocFromServer(doc);
          return { exists: snap.exists(), data: () => snap.data() };
        },
        set: value => sdk.setDoc(doc, value)
      };
    },
    saveDialogue(dialogue) {
      const doc = sdk.doc(firestore, `users/${uid}/srs/D`);
      return sdk.runTransaction(firestore, async transaction => {
        const snapshot = await transaction.get(doc);
        const merged = { lessons: { ...dialogue.lessons }, cards: { ...dialogue.cards } };
        mergeDialogue(snapshot.data(), merged);
        transaction.set(doc, merged);
        return merged;
      });
    },
    saveWordBook(book) {
      const doc = sdk.doc(firestore, `users/${uid}/srs/X`);
      // Merge again in the transaction in case another device wrote after our pull.
      return sdk.runTransaction(firestore, async transaction => {
        const snapshot = await transaction.get(doc);
        const merged = { words: { ...book.words }, cards: { ...book.cards } };
        mergeWordBook(snapshot.data(), merged);
        transaction.set(doc, merged);
        return merged;
      });
    }
  };
}

function pruneMeta() {
  const cutoff = today() - 120;
  meta.days = Object.fromEntries(Object.entries(meta.days).filter(([day]) => +day > cutoff));
  // Sentences not practised for 120 days count as unseen again.
  if (meta.seen) meta.seen = Object.fromEntries(Object.entries(meta.seen).filter(([, ts]) => ts > cutoff * 86400000));
  return meta;
}

async function pull(active) {
  const { db } = active;
  setSync('busy', 'Đang đồng bộ…');
  let timeout;
  const expired = new Promise((_, reject) => {
    timeout = setTimeout(() => reject({ code: 'timeout' }), 10000);
  });
  try {
    const snaps = await Promise.race([Promise.all(KEYS.map(key => db.doc('srs/' + key).get())), expired]);
    if (active !== connection) return;
    const remote = Object.fromEntries(KEYS.map((key, i) => [key, snaps[i].exists ? snaps[i].data() : undefined]));
    const { meta: remoteMeta, G: grammar, X: remoteBook, D: remoteDialogue } = remote;
    const cfgChanged = mergeMeta(remoteMeta);
    const remoteGrammar = grammar?.cards;
    const grammarChanged = mergeCards(remoteGrammar, G);
    const wordBookChanged = mergeWordBook(remoteBook);
    const dialogueChanged = mergeDialogue(remoteDialogue);
    let cardsChanged = false;
    for (const level of LEVELS) {
      if (mergeCards(remote['L' + level]?.cards)) cardsChanged = true;
    }
    // A remote shard may already exist without the cards learned on this device.
    for (const [word, card] of Object.entries(S)) {
      const level = levelOf(word);
      if (level && newerCard(card, remote['L' + level]?.cards?.[word])) dirty.add('L' + level);
    }
    if (Object.entries(G).some(([id, card]) => newerCard(card, remoteGrammar?.[id]))) dirty.add('G');
    if (Object.entries(X.words).some(([id, word]) => newerWord(word, remoteBook?.words?.[id]))
        || Object.entries(X.cards).some(([id, card]) => newerCard(card, remoteBook?.cards?.[id]))) dirty.add('X');
    if (hasNewerMeta(remoteMeta)) dirty.add('meta');
    if (mergeDialogue(D, {
      lessons: Object.assign(Object.create(null), remoteDialogue?.lessons),
      cards: Object.assign(Object.create(null), remoteDialogue?.cards)
    })) dirty.add('D');
    saveLocal();
    active.onUpdate({ cfgChanged, cardsChanged: cardsChanged || wordBookChanged, grammarChanged, dialogueChanged });
  } finally {
    clearTimeout(timeout);
  }
}

async function flush(active) {
  if (active !== connection || active.needsPull || !dirty.size) return;
  setSync('busy', 'Đang lưu…');
  while (active === connection && !active.needsPull && dirty.size) {
    const key = dirty.values().next().value;
    dirty.delete(key);
    try {
      if (key === 'meta') {
        await active.db.doc('srs/meta').set({ cfg, meta: pruneMeta(), t: meta.t || Date.now() });
        if (active === connection) saveLocal();
      } else if (key === 'G') {
        await active.db.doc('srs/G').set({ cards: { ...G } });
      } else if (key === 'D') {
        const merged = await active.db.saveDialogue({ lessons: { ...D.lessons }, cards: { ...D.cards } });
        if (active === connection && mergeDialogue(merged)) {
          saveLocal();
          active.onUpdate({ dialogueChanged: true });
        }
      } else if (key === 'X') {
        const merged = await active.db.saveWordBook({ words: { ...X.words }, cards: { ...X.cards } });
        if (active === connection && mergeWordBook(merged)) {
          saveLocal();
          active.onUpdate({ cardsChanged: true });
        }
      } else {
        const level = +key.slice(1);
        const cards = Object.fromEntries(Object.entries(S).filter(([word]) => levelOf(word) === level));
        await active.db.doc('srs/' + key).set({ cards });
      }
    } catch (error) {
      if (active === connection) dirty.add(key);
      throw error;
    }
  }
}

async function synchronize(active) {
  if (active !== connection || active.busy) return;
  if (!navigator.onLine) {
    setSync('', 'Chưa kết nối được, đang lưu trên máy này');
    return;
  }
  active.busy = true;
  let retry = false;
  try {
    if (active.needsPull) {
      active.needsPull = false;
      await pull(active);
    }
    await flush(active);
    if (active === connection && !active.needsPull) setSync('ok', 'Đã đồng bộ');
  } catch (error) {
    if (active !== connection) return;
    active.needsPull = true;
    retry = true;
    const message = error?.code === 'resource-exhausted' ? 'Hết dung lượng lưu'
      : error?.code === 'timeout' || error?.code === 'unavailable' ? 'Chưa kết nối được, đang lưu trên máy này'
      : 'Chưa lưu được, sẽ thử lại';
    setSync('', message);
  } finally {
    active.busy = false;
    if (active === connection && (active.needsPull || dirty.size)) schedule(retry ? 15000 : 0);
  }
}

export function initSync(config, onUpdate, pageUi = shellUi) {
  ui = pageUi;
  const signInButton = $('#sign-in');
  const signOutButton = $('#sign-out');
  let setup, app, auth, authSDK;
  let revision = 0;
  let signedIn = false;

  function startAuth() {
    setup ??= (async () => {
      const [appSDK, sdk] = await loadAuthSDK();
      authSDK = sdk;
      app = appSDK.initializeApp(config);
      auth = sdk.getAuth(app);
      sdk.onAuthStateChanged(auth, updateAccount);
      sdk.getRedirectResult(auth).catch(() => {
        if (!signedIn) setSync('', 'Chưa đăng nhập được Google');
      });
    })().catch(error => {
      setup = undefined;
      throw error;
    });
    return setup;
  }

  async function updateAccount(user) {
    const current = ++revision;
    clearTimeout(timer);
    connection = undefined;
    signedIn = Boolean(user);
    const accountChanged = useAccount(user?.uid ?? null);
    ui.account(user);
    if (accountChanged) onUpdate({ accountChanged });
    if (!user) {
      setSync('', LOCAL);
      return;
    }

    try {
      const sdk = await import(SDK + 'firebase-firestore.js');
      if (current !== revision) return;
      connection = { db: firestoreAdapter(sdk, app, user.uid), onUpdate, needsPull: true, busy: false };
      schedule(0);
    } catch {
      if (current === revision) setSync('', 'Chưa kết nối được, đang lưu trên máy này');
    }
  }

  signInWithIdToken = async idToken => {
    await startAuth();
    const credential = authSDK.GoogleAuthProvider.credential(idToken);
    return authSDK.signInWithCredential(auth, credential);
  };

  if (signInButton) {
    signInButton.hidden = false;
    signInButton.disabled = false;
    signInButton.onclick = async () => {
      signInButton.disabled = true;
      setSync('busy', 'Đang đăng nhập…');
      try {
        await startAuth();
        const provider = new authSDK.GoogleAuthProvider();
        try {
          await authSDK.signInWithPopup(auth, provider);
        } catch (error) {
          const mobile = /Android|iPhone|iPad|iPod/i.test(navigator.userAgent)
            || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
          if (error.code !== 'auth/popup-blocked' && !mobile) throw error;
          await authSDK.signInWithRedirect(auth, provider);
        }
      } catch {
        setSync('', 'Chưa đăng nhập được Google');
      } finally {
        signInButton.disabled = false;
      }
    };
  }

  if (signOutButton) signOutButton.onclick = async () => {
    signOutButton.disabled = true;
    try {
      await authSDK.signOut(auth);
    } catch {
      setSync('', 'Chưa đăng xuất được');
    } finally {
      signOutButton.disabled = false;
    }
  };

  onLocalChange(() => schedule(2500));
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) schedule(0);
    else requestPull();
  });
  window.addEventListener('online', () => {
    if (connection) requestPull();
    else if (signedIn) updateAccount(auth.currentUser);
    else startAuth().catch(() => {});
  });
  startAuth().catch(() => setSync('', LOCAL));
}
