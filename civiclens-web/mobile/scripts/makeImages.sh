#!/bin/sh
# Makes the app icons and launch images of both apps from resources/coat-of-arms.png (the original app's emblem),
# in the look of the website's logo: the coat of arms on white. Needs ImageMagick 7 ("magick"). Run from mobile/.
set -eu
SRC=resources/coat-of-arms.png
LIGHT='#f4f6fa' # --color-page, light theme
DARK='#0c1523'  # --color-page, dark theme
IOS=ios/App/App/Assets.xcassets
RES=android/app/src/main/res

# The coat of arms on a white square of the given size, filling the given share of it.
square() { magick -size "$1x$1" xc:white \( "$SRC" -resize "$2x$2" \) -gravity center -composite -alpha remove -alpha off "$3"; }
# The coat of arms in a white circle on a coloured page (the website's splash screen).
splash() {
  magick -size "$1x$1" "xc:$2" -fill white -draw "circle $(($1/2)),$(($1/2)) $(($1/2)),$(($1/2-$3/2))" \
    \( "$SRC" -resize "$(($3*72/100))x$(($3*72/100))" \) -gravity center -composite -alpha remove -alpha off "$4"
}

# iOS: one 1024 icon (iOS rounds the corners itself) and the launch image in both appearances.
square 1024 760 "$IOS/AppIcon.appiconset/AppIcon-512@2x.png"
rm -f "$IOS"/Splash.imageset/*.png
splash 2732 "$LIGHT" 520 "$IOS/Splash.imageset/splash-light.png"
splash 2732 "$DARK" 520 "$IOS/Splash.imageset/splash-dark.png"

# Android: adaptive icon (white background, emblem inside the 66 dp safe zone of 108 dp) and older square/round icons.
for pair in mdpi:1 hdpi:1.5 xhdpi:2 xxhdpi:3 xxxhdpi:4; do
  dir="$RES/mipmap-${pair%%:*}"; scale="${pair#*:}"
  fg=$(echo "108*$scale/1" | bc); legacy=$(echo "48*$scale/1" | bc)
  magick -size "${fg}x${fg}" xc:none \( "$SRC" -resize "$(echo "$fg*56/100" | bc)x" \) -gravity center -composite "$dir/ic_launcher_foreground.png"
  square "$legacy" "$(echo "$legacy*74/100" | bc)" "$dir/ic_launcher.png"
  magick "$dir/ic_launcher.png" \( -size "${legacy}x${legacy}" xc:none -fill white -draw "circle $((legacy/2)),$((legacy/2)) $((legacy/2)),0" \) \
    -compose DstIn -composite "$dir/ic_launcher_round.png"
done
# Android 8-11 show this image while the app starts; Android 12+ show the icon on the page colour (styles.xml).
for d in "$RES"/drawable "$RES"/drawable-port-* "$RES"/drawable-land-*; do
  w=$(magick identify -format %w "$d/splash.png"); h=$(magick identify -format %h "$d/splash.png")
  side=$(( (w < h ? w : h) * 40 / 100 ))
  magick -size "${w}x${h}" "xc:$LIGHT" -fill white -draw "circle $((w/2)),$((h/2)) $((w/2)),$((h/2-side/2))" \
    \( "$SRC" -resize "$((side*72/100))x$((side*72/100))" \) -gravity center -composite -alpha remove -alpha off "$d/splash.png"
done
echo "Images written."
