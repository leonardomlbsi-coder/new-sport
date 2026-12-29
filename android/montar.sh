#!/bin/bash
# monta o APK. Ubuntu: apt install aapt apksigner zipalign dalvik-exchange libandroid-23-java
# uso: CHAVE=caminho.jks SENHA=... ./montar.sh saida.apk   (nunca coloque a chave neste repositório)
set -e; cd "$(dirname "$0")"; J=/usr/lib/android-sdk/platforms/android-23/android.jar; T=$(mktemp -d); mkdir $T/c
javac --release 8 -encoding UTF-8 -cp $J -d $T/c $(find src -name '*.java')
dalvik-exchange --dex --min-sdk-version=24 --output=$T/classes.dex $T/c
aapt package -f -M AndroidManifest.xml -S res -I $J -F $T/a.apk
(cd $T; aapt add a.apk classes.dex >/dev/null); zipalign -f 4 $T/a.apk $T/b.apk
apksigner sign --ks "$CHAVE" --ks-pass env:SENHA --out "$1" $T/b.apk; rm -rf $T
