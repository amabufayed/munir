// يبني الموقع للتطبيق (BASE_PATH=/) ثم يزامنه مع مشروع أندرويد ويبني APK تجريبيًا.
// المتطلبات: JDK 17+ و Android SDK (platforms;android-34). يضبط JAVA_HOME و ANDROID_HOME من البيئة.
import { execSync } from 'node:child_process';
import { writeFileSync } from 'node:fs';
import { join } from 'node:path';

const env = { ...process.env, BASE_PATH: '/', SITE_URL: 'https://amabufayed.github.io/munir' };
const sh = (cmd: string, cwd?: string) => execSync(cmd, { stdio: 'inherit', env, cwd });
sh('npm run build');
sh('npx cap sync android');
const sdk = process.env.ANDROID_HOME ?? process.env.ANDROID_SDK_ROOT ?? (process.env.LOCALAPPDATA ? join(process.env.LOCALAPPDATA, 'Android', 'Sdk') : '');
if (sdk) writeFileSync('android/local.properties', `sdk.dir=${sdk.replace(/\\/g, '/')}\n`);
sh(process.platform === 'win32' ? '.\\gradlew.bat assembleDebug' : './gradlew assembleDebug', 'android');
console.log('\nالـ APK: android/app/build/outputs/apk/debug/app-debug.apk');
