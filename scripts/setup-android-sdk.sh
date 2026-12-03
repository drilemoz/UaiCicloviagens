#!/usr/bin/env bash
set -euo pipefail
# Hosted Ubuntu runners already provide the Android command-line tools.
export ANDROID_HOME="${ANDROID_HOME:-${ANDROID_SDK_ROOT:-/usr/local/lib/android/sdk}}"
export ANDROID_SDK_ROOT="$ANDROID_HOME"
manager="$ANDROID_HOME/cmdline-tools/latest/bin/sdkmanager"
if [[ ! -x "$manager" ]]; then
  manager="$(command -v sdkmanager || true)"
fi
if [[ -z "$manager" || ! -x "$manager" ]]; then
  echo '::error::sdkmanager não encontrado no runner. Verifique Android command-line tools.' >&2
  exit 1
fi
if [[ -n "${GITHUB_ENV:-}" ]]; then
  printf 'ANDROID_HOME=%s\nANDROID_SDK_ROOT=%s\n' "$ANDROID_HOME" "$ANDROID_HOME" >> "$GITHUB_ENV"
fi
if [[ -n "${GITHUB_PATH:-}" ]]; then
  printf '%s\n%s\n' "$(dirname "$manager")" "$ANDROID_HOME/platform-tools" >> "$GITHUB_PATH"
fi
"$manager" --sdk_root="$ANDROID_HOME" --version
# yes can receive SIGPIPE after licenses are consumed. Only sdkmanager's status matters.
set +o pipefail
yes | "$manager" --sdk_root="$ANDROID_HOME" --licenses
set -o pipefail
"$manager" --sdk_root="$ANDROID_HOME" --install 'platform-tools' 'platforms;android-36' 'build-tools;36.0.0'
test -f "$ANDROID_HOME/platforms/android-36/android.jar"
test -d "$ANDROID_HOME/build-tools/36.0.0"
