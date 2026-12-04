# 路线B基座（ponwrt-mainline-hg5585f 分支）

- 基座来源: pbs05/ponwrt @ master, commit f6977f2947eb355b106470354feae3d14868fbdd
  (kernel 6.18, LuCI Master 26.013, author date 2026-11-16)
- 树路径: /home/work/pontrees/ponwrt-mainline
- 获取方式: cp -a /home/work/pon-study/ref-61555012/ponwrt-master（该参考树 origin=pbs05/ponwrt，
  partial clone blob:none），随后 `git fetch origin master` 校验同源。
- HG5585F-CU/CT 设备定义已原生存在:
  - target/linux/airoha/image/an7581.mk: `Device/fiberhome_hg5585f-common`（KERNEL_LOADADDR=0x8a000000,
    FitImageLzma, KERNEL_IN_UBI, BLOCKSIZE=128k, PAGESIZE=2048）+ cu/ct/cu-usb-sfp/ct-usb-sfp 四个 variant。
  - target/linux/airoha/dts/an7581-fiberhome-hg5585f-{common,cu-common,ct-common,cu,ct,*-usb-sfp}.dts*
  - WiFi: kmod-mt7915e + kmod-mt7916-firmware（MT7916D, compatible="mediatek,mt76"）。
- git 身份: user.name=saiban, user.email=saiban@ponwrt
- 本 commit = 基线锚点，后续所有路线B补丁以此为 parent。
