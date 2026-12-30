#!/bin/sh
# Compiles the add-on into dist/ and packs it into one file that GNOME can install.
set -e
cd "$(dirname "$0")"
rm -rf dist
./node_modules/.bin/tsc
cp metadata.json stylesheet.css LICENSE dist/
cp -r icons schemas dist/
gnome-extensions pack dist --force --extra-source=awake --extra-source=drawing --extra-source=icons --extra-source=screenshot --extra-source=shell --extra-source=LICENSE
