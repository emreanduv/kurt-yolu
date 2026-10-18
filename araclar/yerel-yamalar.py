"""iOS/Android projelerine Kurt Yolu ayarlarını uygular (dikey ekran, sürüm numarası, imza, şifreleme beyanı).
Birden çok kez çalıştırmak güvenlidir."""
import re, os
KOK = os.path.join(os.path.dirname(__file__), '..')
def oku(p): return open(os.path.join(KOK, p), encoding='utf-8').read()
def yaz(p, s): open(os.path.join(KOK, p), 'w', encoding='utf-8').write(s)

p = 'android/app/build.gradle'; s = oku(p)
if 'VERSION_CODE' not in s:
    s = s.replace('        versionCode 1\n        versionName "1.0"', '''        def vc = System.getenv("VERSION_CODE")
        def vn = System.getenv("VERSION_NAME")
        versionCode = (vc ? vc : "1") as Integer
        versionName = (vn ? vn : "1.0")''')
if 'ANDROID_KEYSTORE_PATH' not in s:
    s = s.replace('    buildTypes {\n        release {', '''    signingConfigs {
        release {
            if (System.getenv("ANDROID_KEYSTORE_PATH")) {
                storeFile file(System.getenv("ANDROID_KEYSTORE_PATH"))
                storePassword System.getenv("ANDROID_KEYSTORE_PASSWORD")
                keyAlias System.getenv("ANDROID_KEY_ALIAS")
                keyPassword System.getenv("ANDROID_KEYSTORE_PASSWORD")
            }
        }
    }
    buildTypes {
        release {
            if (System.getenv("ANDROID_KEYSTORE_PATH")) { signingConfig signingConfigs.release }''')
yaz(p, s)

p = 'android/app/src/main/AndroidManifest.xml'; s = oku(p)
if 'screenOrientation' not in s:
    s = s.replace('android:name=".MainActivity"', 'android:name=".MainActivity"\n            android:screenOrientation="portrait"')
yaz(p, s)

p = 'ios/App/App/Info.plist'; s = oku(p)
if 'ITSAppUsesNonExemptEncryption' not in s:
    s = s.replace('<dict>', '''<dict>
	<key>UIStatusBarHidden</key>
	<true/>
	<key>UIRequiresFullScreen</key>
	<true/>
	<key>ITSAppUsesNonExemptEncryption</key>
	<false/>''', 1)
s = re.sub(r'<key>UISupportedInterfaceOrientations</key>\s*<array>.*?</array>', '<key>UISupportedInterfaceOrientations</key>\n\t<array>\n\t\t<string>UIInterfaceOrientationPortrait</string>\n\t</array>', s, count=1, flags=re.S)
s = re.sub(r'<key>UISupportedInterfaceOrientations~ipad</key>\s*<array>.*?</array>', '<key>UISupportedInterfaceOrientations~ipad</key>\n\t<array>\n\t\t<string>UIInterfaceOrientationPortrait</string>\n\t\t<string>UIInterfaceOrientationPortraitUpsideDown</string>\n\t</array>', s, count=1, flags=re.S)
yaz(p, s)
print('yamalar uygulandı')
