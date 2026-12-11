#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")/.."
ROOT=$PWD
DEPS=${PINEPAL_DEPS:-/workspace}
export UV_CACHE_DIR="$DEPS/.cache/uv"
uv venv --allow-existing "$DEPS/.pinepal-venv"
uv pip install --python "$DEPS/.pinepal-venv/bin/python" cmake==4.5.1 ninja==1.13.2 -r backend/requirements.lock
export PATH="$DEPS/.pinepal-venv/bin:$PATH"
fetch() {
 local path=$1 url=$2 ref=$3 sha=$4
 if [ ! -d "$path" ]; then git clone --depth 1 --branch "$ref" "$url" "$path"; fi
 test "$(git -C "$path" rev-parse HEAD)" = "$sha"
 test -z "$(git -C "$path" status --porcelain)"
}
fetch "$DEPS/.pinepal-lvgl" https://github.com/lvgl/lvgl.git v9.5.0 85aa60d18b3d5e5588d7b247abf90198f07c8a63
fetch "$DEPS/.pinepal-sdl" https://github.com/libsdl-org/SDL.git release-2.32.10 5d249570393f7a37e037abf22cd6012a4cc56a71
cmake -S "$DEPS/.pinepal-sdl" -B "$DEPS/.pinepal-sdl-build" -G Ninja -DCMAKE_BUILD_TYPE=Release -DSDL_TEST=OFF -DSDL_STATIC=OFF -DCMAKE_INSTALL_PREFIX="$DEPS/.pinepal-prefix"
cmake --build "$DEPS/.pinepal-sdl-build" -j 4
cmake --install "$DEPS/.pinepal-sdl-build"
cmake -S "$ROOT" -B build -G Ninja -DCMAKE_BUILD_TYPE=Debug -DLVGL_DIR="$DEPS/.pinepal-lvgl" -DCMAKE_PREFIX_PATH="$DEPS/.pinepal-prefix"
cmake --build build -j 4
ctest --test-dir build --output-on-failure
python -m pytest -q
SDL_VIDEODRIVER=dummy SDL_RENDER_DRIVER=software ./build/pinepal --smoke
