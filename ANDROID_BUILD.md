# Android build

The Android wrapper uses the application ID `com.gauravshankpal.citydrive`.

## Prepare the project

Install Node.js LTS, JDK 17 or later, and Android Studio with the Android SDK.
Then run these commands from the project directory:

```powershell
npm install
npm run copy:web
npx cap add android
npm run android:sync
```

Open the native project with `npm run android:open`, or build a debug APK with:

```powershell
Set-Location android
.\gradlew.bat assembleDebug
```

The debug APK is written under `android/app/build/outputs/apk/debug/`.

## Store releases

Amazon Appstore and Samsung Galaxy Store submissions require a release-signed
Android package, store-specific listing details, and developer accounts.
Create and safeguard your own release signing key, then configure it locally
in Android Studio. Never commit signing keys or passwords to this repository.
Build a signed APK or Android App Bundle (AAB) from Android Studio before
uploading it to a store.
