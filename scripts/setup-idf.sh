#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")/.."
DEPS=${PINEPAL_DEPS:-/workspace}
export IDF_TOOLS_PATH="$DEPS/.pinepal-idf-tools"
export PIP_CACHE_DIR="$DEPS/.cache/pip"
export PATH="$DEPS/.pinepal-venv/bin:$PATH"
if [ ! -d "$DEPS/.pinepal-idf" ]; then
 git clone --depth 1 --branch v5.5.5 --recursive --shallow-submodules https://github.com/espressif/esp-idf.git "$DEPS/.pinepal-idf"
fi
test "$(git -C "$DEPS/.pinepal-idf" rev-parse HEAD)" = b774170ff46c393eeb5e495ea37936038d3f4f4f
"$DEPS/.pinepal-idf/install.sh" esp32s3
source "$DEPS/.pinepal-idf/export.sh"
cd firmware
idf.py -DIDF_TARGET=esp32s3 build
