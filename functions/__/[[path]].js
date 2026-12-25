// 把 Google 登入用的 /__/auth/ 頁面轉給 Firebase，讓登入在 自己的網址 同一個網址完成
// （手機加到主畫面後，跨網址登入會被瀏覽器擋，所以要走同網址）
const FIREBASE_HOST = 'cardbox-782f8.firebaseapp.com';
export async function onRequest({ request }) {
  const url = new URL(request.url);
  url.hostname = FIREBASE_HOST;
  url.port = '';
  url.protocol = 'https:';
  return fetch(new Request(url.toString(), request));
}
