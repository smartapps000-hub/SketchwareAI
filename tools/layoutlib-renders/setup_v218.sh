#!/bin/bash
# v2.1.8: on top of setup_v217.sh: the first-launch welcome sheet (WelcomeSignIn as it is), the gate sheet's new words
# (SignInGate as it is, copied by setup_v217.sh), Settings' App Users card and Share line (SettingsActivity, Creator and
# UsersCounter as they are). Stand-ins get what the real classes read. Usage: setup_v218.sh <repo>;
# ./gradlew :render:testDebugUnitTest --tests 'pz.V218*'
set -e
T=$(cd $(dirname $0) && pwd); REPO=$1; SRC=$REPO/app/src/main; DST=$T/render/src/main
bash $T/setup_v217.sh $REPO > /dev/null
J=$DST/java; G=$J/com/sketchware/ai/github
# the welcome sheet as it is; its screen type is the window-less base here
sed -e 's/^import com\.sketchware\.remod\.R;/import pz.render.R;/' -e '/^import android\.app\.Activity;/d' \
  -e 's/\bActivity\b/com.besome.sketch.lib.base.BaseAppCompatActivity/g' \
  $SRC/java/com/sketchware/ai/github/WelcomeSignIn.java > $G/WelcomeSignIn.java
# the window-less base has no window focus: the sheet is drawn here, never shown
sed -i 's/!a\.hasWindowFocus()/false/' $G/WelcomeSignIn.java
# the stand-ins: what the welcome sheet reads
grep -q "gatePassed" $G/AppControl.java || sed -i 's/    public static boolean fetchedOnline() { return true; }/&\n    public static boolean gatePassed() { return true; }/' $G/AppControl.java
# FollowWatch / SignInPrompt (copied as they are) renew a run-out token first: nothing to renew in a render
[ -f $G/TokenRefresher.java ] || cat > $G/TokenRefresher.java <<'X'
package com.sketchware.ai.github;
/** Render stand-in: the stored token as it is. */
public final class TokenRefresher {
    public static String freshToken(android.content.Context c) { return TokenStore.get(c).token(); }
    public static void renewIfDueAsync(android.content.Context c) { }
}
X
grep -q "tokenKind" $G/GitHubSession.java || sed -i 's/public int repositories = -1; public long checkedAt; public String problem;/& public int tokenKind;/' $G/GitHubSession.java
grep -q "isOpen" $G/GitHubInAppAuthDialog.java || sed -i 's/    public static GitHubInAppAuthDialog show(android.content.Context a, Done d) { return null; }/&\n    public static boolean isOpen() { return false; }/' $G/GitHubInAppAuthDialog.java
sed -i 's/VERSION_NAME = "v2.1.7-render-minApi26"; public static final int VERSION_CODE = 214;/VERSION_NAME = "v2.1.8-render-minApi26"; public static final int VERSION_CODE = 215;/' $J/com/sketchware/remod/BuildConfig.java
for f in $(grep -rl "com\.sketchware\.remod\.R\." $J 2>/dev/null); do sed -i 's/com\.sketchware\.remod\.R\./pz.render.R./g' $f; done
echo "v2.1.8 render sources ready"
