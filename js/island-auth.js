import { firebaseConfig } from './firebase-config.js';
import { loadAuthSDK } from './sync.js';
import { applyTheme, initTheme, readTheme } from './theme.js';

const params = new URLSearchParams(location.hash.slice(1));
history.replaceState(history.state, '', location.pathname + location.search);
const portText = params.get('port');
const port = Number(portText);
const state = params.get('state');
const button = document.querySelector('#island-google');
const status = document.querySelector('#auth-status');

applyTheme(readTheme());
initTheme();

async function sendToken(idToken) {
  const endpoint = 'http://127.0.0.1:' + port + '/token';
  try {
    const response = await fetch(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ state, idToken }),
      redirect: 'error'
    });
    if (response.ok) {
      status.textContent = 'Xong. Quay lại My Island để ôn tiếp.';
      button.hidden = true;
      return;
    }
  } catch {
    // The browser can block a cross-origin request to loopback.
  }
  location.replace(endpoint + '?state=' + encodeURIComponent(state) + '#id_token=' + encodeURIComponent(idToken));
}

async function signIn(appSDK, sdk) {
  button.disabled = true;
  status.textContent = 'Đang đăng nhập…';
  try {
    const app = appSDK.initializeApp(firebaseConfig, 'island-auth');
    const auth = sdk.initializeAuth(app, {
      persistence: sdk.inMemoryPersistence,
      popupRedirectResolver: sdk.browserPopupRedirectResolver
    });
    const result = await sdk.signInWithPopup(auth, new sdk.GoogleAuthProvider());
    const idToken = sdk.GoogleAuthProvider.credentialFromResult(result)?.idToken;
    if (!idToken) throw new Error('Thiếu mã đăng nhập');
    status.textContent = 'Đang gửi về My Island…';
    await sendToken(idToken);
  } catch {
    status.textContent = 'Chưa đăng nhập được. Hãy thử lại.';
    button.disabled = false;
  }
}

// Load the SDK before enabling the button so the popup opens from the click.
async function prepareSignIn() {
  button.disabled = true;
  button.hidden = false;
  status.textContent = 'Đang kết nối với Google…';
  try {
    const [appSDK, sdk] = await loadAuthSDK();
    button.onclick = () => signIn(appSDK, sdk);
    status.textContent = '';
  } catch {
    status.textContent = 'Chưa kết nối được với Google. Hãy thử lại.';
    button.onclick = prepareSignIn;
  }
  button.disabled = false;
}

if (!/^\d+$/.test(portText) || port < 1024 || port > 65535 || !/^[A-Za-z0-9_-]{16,128}$/.test(state)) {
  status.textContent = 'Liên kết không hợp lệ. Hãy bấm đăng nhập lại từ My Island.';
} else {
  prepareSignIn();
}
