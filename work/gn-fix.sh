#!/bin/bash
# gn host build: gen.py defaults to clang++; make node has no clang -> force HOSTCXX (g++/ccache wrapper)
M=/home/work/pontrees/ponwrt-mainline/package/feeds/packages/gn/Makefile
[ -f "$M" ] || { echo "gn Makefile missing"; exit 0; }
if grep -q 'CXX="$(HOSTCXX)"' "$M"; then echo "gn patch OK"; exit 0; fi
sed -i 's|$(PYTHON) $(HOST_BUILD_DIR)/build/gen.py|CXX="$(HOSTCXX)" $(PYTHON) $(HOST_BUILD_DIR)/build/gen.py|' "$M"
if grep -q 'CXX="$(HOSTCXX)"' "$M"; then echo "gn patch OK"; else echo "gn patch MISSING"; exit 1; fi
