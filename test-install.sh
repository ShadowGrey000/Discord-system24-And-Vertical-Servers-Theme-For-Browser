#!/bin/sh
# Runs an installer of a browser extension against the latest release, in a temporary home folder.
#   sh test-install.sh sh install.sh
#   sh test-install.sh powershell install.ps1
set -eu
shell=$1 script=$2 name=Discord-system24 manifest=extension/manifest.json options='-Install extension'
root=$(mktemp -d)
trap 'rm -rf "$root"' EXIT
home="$root/home folder"
folder=$home/$name
mkdir -p "$home"
run() {
    case $shell in
        sh) if [ "${1:-}" ]; then HOME=$home sh "$script" --uninstall; else HOME=$home sh <"$script"; fi ;;
        *) USERPROFILE=$(cygpath -w "$home") "$shell" -NoProfile -ExecutionPolicy Bypass -File "$script" $options ${1:+-Uninstall} ;;
    esac
}
check() { if "$@"; then echo "ok: $*"; else echo "FAILED: $*" >&2; exit 1; fi; }
refuses() { if run "$@" >/dev/null 2>&1; then return 1; fi; }
only_home() { [ "$(ls -A "$home" | grep system24 || true)" = "$1" ]; }

run | grep 'Load unpacked'
check test -f "$folder/$manifest"
check only_home "$name"
sed 's/"version": *"[^"]*"/"version": "0.0.1"/' "$folder/$manifest" >"$root/manifest.json"
mv "$root/manifest.json" "$folder/$manifest"
touch "$folder/stale.js"
if [ -f "$folder/theme/manifest.json" ]; then echo '{"theme":{},"mine":1}' >"$folder/theme/manifest.json"; mine=1; fi
run | grep 'It was 0.0.1'
check test ! -e "$folder/stale.js"
check test ! "$(grep '"0.0.1"' "$folder/$manifest")"
[ ! "${mine:-}" ] || check grep -q mine "$folder/theme/manifest.json"
check only_home "$name"
mkdir "$folder/.git"
check refuses
check refuses uninstall
check test -d "$folder/.git"
rmdir "$folder/.git"
run uninstall
check only_home ''
mkdir "$folder" && echo mine >"$folder/notes.txt"
check refuses
check refuses uninstall
check test -f "$folder/notes.txt"
echo 'Installer: all checks passed'
