# GIIT Firebase Cloud Messaging setup

GIIT's push integration uses Firebase Cloud Messaging (FCM) for browser and installable-web-app notifications. Existing GIIT in-app notifications remain the source of truth. SMS is not used by this integration.

## 1. Create the Firebase project

1. Open the Firebase Console and create a project for GIIT.
2. Add a Web App in Project settings.
3. Copy the web app configuration values into the frontend build environment:
   - VITE_FIREBASE_API_KEY
   - VITE_FIREBASE_AUTH_DOMAIN
   - VITE_FIREBASE_PROJECT_ID
   - VITE_FIREBASE_STORAGE_BUCKET
   - VITE_FIREBASE_MESSAGING_SENDER_ID
   - VITE_FIREBASE_APP_ID
4. In Project settings → Cloud Messaging → Web Push certificates, generate a Web Push key pair. Put the public key in VITE_FIREBASE_VAPID_KEY.
5. Ensure Firebase Cloud Messaging is enabled for the project.

These web app values and the VAPID public key are public client configuration. They are not service-account secrets.

## 2. Configure the backend service account

1. In Firebase Console → Project settings → Service accounts, generate a private key for the service account used by the Firebase Cloud Messaging HTTP v1 API.
2. Ensure the Firebase Cloud Messaging API is enabled for this Google Cloud project.
3. Store the entire service-account JSON as the Render secret environment variable FIREBASE_SERVICE_ACCOUNT_JSON, or base64-encode the JSON and store it as FIREBASE_SERVICE_ACCOUNT_BASE64.
4. Never put the service-account JSON/private key in the repository, frontend variables, Worker source, or browser.
5. Set GIIT_PUBLIC_APP_URL to:
   https://global-institute-of-information-technology.alyscyber.workers.dev

The API only starts the push delivery worker when the service-account environment variable is present. Without it, existing in-app notifications continue working and the device opt-in control remains unavailable.

## 3. Configure the frontend build

Set the seven VITE_FIREBASE_* values in the environment used to build the Cloudflare Worker assets. They must be available at Vite build time. Rebuild and deploy the Worker so the public Firebase configuration is embedded in the web app.

The Firebase service worker is served at /firebase-messaging-sw.js from the same GIIT Worker origin and receives only public Firebase web configuration.

## 4. User opt-in

Each signed-in user opens the account menu in their GIIT portal and chooses Enable push notifications. The browser asks for notification permission. The device token is then bound to the authenticated GIIT account. Users can turn notifications off for that device from the same menu.

Push permission is per browser/device. A user may enable more than one device. Users who do not opt in continue to receive their existing in-app notifications.

## 5. Delivery and operations

The database migration 053 creates device-token storage and a durable notification push outbox. A database trigger adds newly created GIIT inbox notifications to the outbox only for recipients with an enabled device. The backend worker sends queued messages through FCM, retries transient failures, and disables expired/invalid device tokens.

No SMS provider is configured or called by this feature. Firebase Cloud Messaging is a no-cost messaging service; Google Cloud/Firebase project features and any ancillary infrastructure should still be reviewed for applicable quotas and billing settings.
