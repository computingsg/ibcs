#!/bin/sh
# Downloads the open fonts that the books are set in, into books/typeset/fonts/ttf, and checks each file.
# The fonts are not kept in this repository. All of them are under the SIL Open Font License 1.1.
# Source: github.com/google/fonts, at one fixed commit, so that every build uses the same files.
set -e
cd "$(dirname "$0")/../typeset/fonts"
mkdir -p ttf
cd ttf
base=https://raw.githubusercontent.com/google/fonts/d50d12f162efc7bde4ce60f64b03949c56c9f317/ofl

get() { # get <path in google/fonts> <file name here> <sha256>
  if [ ! -f "$2" ] || ! echo "$3  $2" | sha256sum -c --status; then
    curl -sS -L --fail -o "$2" "$base/$1"
  fi
  echo "$3  $2" | sha256sum -c --status || { echo "Wrong checksum: $2"; exit 1; }
}

get firasans/FiraSans-Regular.ttf FiraSans-Regular.ttf c29556a2719bf613ef3d5e070e40d903a8965d9c081beca1375dc1e6e0f93c23
get firasans/FiraSans-Medium.ttf FiraSans-Medium.ttf cbc1842cbed8c1d1146ba7c9db97d8f28c9bedfd25f41c5b0e1259ca48622328
get firasans/FiraSans-SemiBold.ttf FiraSans-SemiBold.ttf db0321f83eb3e9f527b8af384a1b3fefdc1039cf2b06fd39b3f61492bda9561c
get firasans/FiraSans-Bold.ttf FiraSans-Bold.ttf a4d8e149ecdd4874a0726eb0af894488b3b31c423d6b0017c8f415ed1b795b45
get firasanscondensed/FiraSansCondensed-Regular.ttf FiraSansCondensed-Regular.ttf c67609f14fc9d328442bfffcc31988b0f76e5575cf460fcc1f3dd8e4912fe257
get firasanscondensed/FiraSansCondensed-Medium.ttf FiraSansCondensed-Medium.ttf 6385967fe921a6ee837221cde461e695e77f8931a3ca4bc82c7c1c1a5fe47f86
get firasanscondensed/FiraSansCondensed-SemiBold.ttf FiraSansCondensed-SemiBold.ttf 5a9586bc549d557c415a6a3dc88658b1453d1df661edf811954ebd55776c01cd
get firasanscondensed/FiraSansCondensed-Bold.ttf FiraSansCondensed-Bold.ttf b9371052e58ec5b709153dd0fffc60b5205b4d3435cf957c2522705b31b0dbcc
get firasansextracondensed/FiraSansExtraCondensed-SemiBold.ttf FiraSansExtraCondensed-SemiBold.ttf 54fc425c016631fbaa1ae2aa1f59f53e46e9c3805fa1df5a217613d8b6228ec7
get firasansextracondensed/FiraSansExtraCondensed-ExtraBold.ttf FiraSansExtraCondensed-ExtraBold.ttf 056cad28b3697bf0a093eb49e55d02e873b1de1eb4ed64467c8c80b10c6750e9
get firasansextracondensed/FiraSansExtraCondensed-Black.ttf FiraSansExtraCondensed-Black.ttf 9792878489db97d068aaf115cab50bdadd1e843274ff51b3786ca8102ba16a87
get firamono/FiraMono-Regular.ttf FiraMono-Regular.ttf 2e00b0cf3106a3d792f35711b7722740b76c02ee7300ea8c60f940584b7a8ac9
get firamono/FiraMono-Bold.ttf FiraMono-Bold.ttf 61f0ca3ae72a83deb807040f314e1b8b4e40b08213df243db9fd430095cab305
get "shantellsans/ShantellSans%5BBNCE,INFM,SPAC,wght%5D.ttf" ShantellSans-Variable.ttf d98a7913853f78d71aa0b86daf66b5eddb5a3266c07bfd51ef70632b88c41084
get firasans/OFL.txt OFL-FiraSans.txt 8f24842e9174beda18a556c2ae7d54f5dc444340c19a3a9ef77e23bca366adbd
get firamono/OFL.txt OFL-FiraMono.txt d1829ff3455bbf3b9d13dfb0a57758a863107c9108aab48558f26f37f1094180
get shantellsans/OFL.txt OFL-ShantellSans.txt ebfce7d104d597c385b71e9fbf8f0e2034e73320f857086105dc265b82c05caa

echo "14 font files and 3 licence texts are in books/typeset/fonts/ttf."
