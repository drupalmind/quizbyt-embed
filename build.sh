#!/bin/sh
# Builds dist/quizbyt.zip, ready for Plugins > Add New > Upload Plugin.
set -e
cd "$(dirname "$0")"
mkdir -p dist
rm -f dist/quizbyt.zip
(cd wordpress && zip -rq ../dist/quizbyt.zip quizbyt -x '*.DS_Store')
echo "dist/quizbyt.zip"
