#!/usr/bin/env bash
set -euo pipefail

ROOT="$(cd "$(dirname "$0")" && pwd)"
cd "$ROOT"

# Build the bundled libsndfile first. The repository may contain configure
# cache files generated on Windows, so replace the old platform guesses.
sudo apt-get update
sudo apt-get install -y build-essential autoconf automake libtool
cd "$ROOT/src/libSndFile"
cp /usr/share/misc/config.guess ./config.guess
cp /usr/share/misc/config.sub ./config.sub
rm -f config.cache config.status config.log libtool
rm -rf autom4te.cache
./configure
make -j"$(nproc)"

cd "$ROOT"
mkdir -p build/linux
rm -f build/linux/*.o bin/EAQUAL
CPPFLAGS="-I./src/libEAQUAL -I./src/libSndFile/src -I./src/GlobalHeaders -I./src/EAQUALFrontEnd"
for source in src/libEAQUAL/*.cpp src/EAQUALFrontEnd/*.cpp; do
    object="build/linux/$(basename "$source" .cpp).o"
    g++ -std=gnu++98 -O2 -fpermissive $CPPFLAGS -c "$source" -o "$object"
done
g++ -O2 build/linux/*.o \
    -L./src/libSndFile/src/.libs \
    -Wl,-rpath,'$ORIGIN/../src/libSndFile/src/.libs' \
    -lsndfile -lm -o bin/EAQUAL
chmod +x bin/EAQUAL
file bin/EAQUAL
