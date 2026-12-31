#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")"
mkdir -p out
find src/main/java src/test/java -name '*.java' > out/test-sources.txt
javac -d out @out/test-sources.txt
java -cp out com.bhagesh.signal.BackendTest
