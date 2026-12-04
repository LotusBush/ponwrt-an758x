#!/bin/bash
# Lane: mainline 6.18 (pbs05/ponwrt f6977f29) an7581 build for HG5382A + XG-040G-MD
# Default theme carbon; passwall + pon-status(chip status) + airoha-npu; PON/NPU via airoha.
cd /home/work/pontrees/ponwrt-mainline || exit 1
LOG=/home/work/pontrees/work/build-mainline-an7581.log
echo "=== build start $(date '+%F %T %Z') ===" | tee -a "$LOG"
[ -f .config ] || cp work/mainline-an7581.config .config
echo "--- feeds update ---" | tee -a "$LOG"
./scripts/feeds update -a >>"$LOG" 2>&1 && echo "feeds update OK" || echo "feeds update FAIL"
echo "--- feeds install ---" | tee -a "$LOG"
./scripts/feeds install -a >>"$LOG" 2>&1 && echo "feeds install OK" || echo "feeds install FAIL"
echo "--- oldconfig ---" | tee -a "$LOG"
yes '' | make oldconfig >>"$LOG" 2>&1 && echo "oldconfig OK" || echo "oldconfig FAIL"
# verify device + theme survived oldconfig
grep -E '^CONFIG_TARGET_DEVICE_airoha_an7581_DEVICE_(fiberhome_hg5382a|nokia_xg-040g-md-ubi)=y' .config && echo "devices OK" || echo "DEVICES MISSING"
grep -E '^CONFIG_PACKAGE_luci-theme-carbon=y' .config && echo "carbon OK" || echo "carbon MISSING"
echo "--- make -j50 start $(date '+%F %T') ---" | tee -a "$LOG"
echo "--- gn fix ---" | tee -a "$LOG"
bash work/gn-fix.sh >>"$LOG" 2>&1
make -j50 >>"$LOG" 2>&1
RC=$?
echo "=== build done $(date '+%F %T %Z') EXIT=$RC ===" | tee -a "$LOG"
exit $RC
