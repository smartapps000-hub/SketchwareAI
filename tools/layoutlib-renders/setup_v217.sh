#!/bin/bash
# v2.1.7: on top of setup_v216.sh: the guide package as it is (Creator, Tutorials, UsersCounter: Home's one-time cards,
# the tutorial sheets, the users counter), the sign-in gate's sheet (SignInGate as it is), Settings in its new order
# (proof banner, account, creator & support card, App Users) and the Play Store's course banner (both copied as they
# are by setup_v210.sh). Stand-ins get what the real classes read. Usage: setup_v217.sh <repo>;
# ./gradlew :render:testDebugUnitTest --tests 'pz.V217*'
set -e
T=$(cd $(dirname $0) && pwd); REPO=$1; SRC=$REPO/app/src/main; DST=$T/render/src/main
bash $T/setup_v216.sh $REPO > /dev/null
J=$DST/java; G=$J/com/sketchware/ai/github; P=$J/com/sketchware/ai/project; U=$J/com/sketchware/ai/ui
real() { sed -e 's/^import com\.sketchware\.remod\.R;/import pz.render.R;/' \
  -e 's/\(android\.os\.\)\{0,1\}Environment\.getExternalStorageDirectory()/new java.io.File(System.getProperty("java.io.tmpdir"), "render-storage")/g' \
  -e 's/\bActivity activity\b/com.besome.sketch.lib.base.BaseAppCompatActivity activity/g' "$1" > "$2"; }
mkdir -p $J/com/sketchware/ai/guide
for f in Creator Tutorials UsersCounter; do real $SRC/java/com/sketchware/ai/guide/$f.java $J/com/sketchware/ai/guide/$f.java; done
real $SRC/java/com/sketchware/ai/github/SignInGate.java $G/SignInGate.java
# the gate's facts outside the sheet: Home's list, the list file reader, the window-less base as its screen type
sed -i -e 's/a\.a\.a\.GC\.lastList()/null/; s/a\.a\.a\.lC\.b(scId)/null/' \
  -e 's/java\.lang\.ref\.WeakReference<Activity>/java.lang.ref.WeakReference<com.besome.sketch.lib.base.BaseAppCompatActivity>/g' \
  -e 's/        Activity previousOwner = /        com.besome.sketch.lib.base.BaseAppCompatActivity previousOwner = /' -e 's/com\.sketchware\.ai\.project\.Demos\.MARK/"demo.json"/' $G/SignInGate.java
# BlockGuide (copied by setup_v215.sh) hands its screen to the watch pill: the window-less base here
sed -i 's/android\.app\.Activity/com.besome.sketch.lib.base.BaseAppCompatActivity/g' $U/BlockGuide.java
# the stand-ins: what the real classes read
grep -q "fetchedOnline" $G/AppControl.java || sed -i 's/    public static Config CONFIG;/&\n    public static boolean fetchedOnline() { return true; }/' $G/AppControl.java
grep -q "public com.sketchware.ai.guide.Creator creator" $G/AppControl.java || sed -i 's/public int latestVersionCode; public String latestVersionName; public String comingSoon = "";/& public boolean signInGates = true; public com.sketchware.ai.guide.Creator creator = com.sketchware.ai.guide.Creator.defaults();/' $G/AppControl.java
cat > $G/AuthGuard.java <<'X'
package com.sketchware.ai.github;
/** Render stand-in: signed out, sign-in available. */
public final class AuthGuard {
    public static boolean check(android.content.Context a) { return true; }
    public static boolean verifyHardwareBoundSession(android.content.Context a) { return false; }
    public static boolean isUnavailable() { return false; }
    public static void reset() { }
}
X
cat > $G/SignatureGuard.java <<'X'
package com.sketchware.ai.github;
public final class SignatureGuard { public static boolean trusted() { return true; } }
X
grep -q "static boolean supported" $G/TokenStore.java || sed -i 's/    public static TokenStore get(android.content.Context c) { return new TokenStore(); }/&\n    public static boolean supported() { return true; }/' $G/TokenStore.java
sed -i 's/    public interface Done { void signedIn(String login); }/    public interface Done { void signedIn(String login); default void closed() { } }/' $G/GitHubInAppAuthDialog.java
grep -q "static void changed()" $G/GitHubSession.java || sed -i 's/    public static void signOut(android.content.Context c) { }/&\n    static void changed() { }/' $G/GitHubSession.java
# Settings' build number line: this release
sed -i 's/VERSION_NAME = "v2.1.2-render-minApi26"; public static final int VERSION_CODE = 209;/VERSION_NAME = "v2.1.7-render-minApi26"; public static final int VERSION_CODE = 214;/' $J/com/sketchware/remod/BuildConfig.java
for f in $(grep -rl "com\.sketchware\.remod\.R\." $J 2>/dev/null); do sed -i 's/com\.sketchware\.remod\.R\./pz.render.R./g' $f; done
echo "v2.1.7 render sources ready"
