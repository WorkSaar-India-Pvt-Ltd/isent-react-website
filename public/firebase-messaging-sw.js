importScripts(
  "https://www.gstatic.com/firebasejs/9.0.0/firebase-app-compat.js",
);
importScripts(
  "https://www.gstatic.com/firebasejs/9.0.0/firebase-messaging-compat.js",
);
// // Initialize the Firebase app in the service worker by passing the generated config
const firebaseConfig = {
  apiKey: "AIzaSyBKoU2yhOjMDL5IquINM1W5Fb1MH12UO1Y",
  authDomain: "isent-2801a.firebaseapp.com",
  projectId: "isent-2801a",
  storageBucket: "isent-2801a.firebasestorage.app",
  messagingSenderId: "154149946829",
  appId: "1:154149946829:web:e0e51716aa66d744053084",
  measurementId: "G-RFDJK7LW24"
};



firebase?.initializeApp(firebaseConfig);

// Retrieve firebase messaging
const messaging = firebase?.messaging();

messaging.onBackgroundMessage(function (payload) {
  const notificationTitle = payload.notification.title;
  const notificationOptions = {
    body: payload.notification.body,
  };

  self.registration.showNotification(notificationTitle, notificationOptions);
});
