# Airoha EN7581 NPU firmware, NOWIFI variant - built from ClankerNPU
# Safe bring-up image: init + tunnel offload + TR-471 cores only, WiFi
# paths compiled out. For Ethernet/PON-only offload boards (XG-040G-MD).
# Rebuild: make SOC=AN7581 WIFI=NOWIFI in work/refs/ClankerNPU, then copy
# the two .bin outputs into files/lib/firmware/airoha/ (see NPU-PORT md).
include $(TOPDIR)/rules.mk

PKG_NAME:=airoha-en7581-nowifi-npu-firmware
PKG_VERSION:=2026.12.05
PKG_RELEASE:=3

PKG_MAINTAINER:=saiban <saiban@ponwrt>
PKG_LICENSE:=GPL-2.0-or-BSD-2-Clause
PKG_FILES_CHECKSUMS:=1

include $(INCLUDE_DIR)/package.mk

define Package/airoha-en7581-nowifi-npu-firmware
  SECTION:=firmware
  CATEGORY:=Firmware
  TITLE:=Airoha EN7581 NPU firmware (ClankerNPU, NOWIFI)
  DEPENDS:=@TARGET_airoha
  URL:=https://github.com/ClankerConstruction/ClankerNPU
  CONFLICTS:=airoha-en7581-npu-firmware
endef

define Package/airoha-en7581-nowifi-npu-firmware/description
  RISC-V NPU datapath firmware for AN7581, NOWIFI variant (no WiFi
  datapath; init + tunnel offload + TR-471), cross-built from
  ClankerConstruction/ClankerNPU. Installed as
  /lib/firmware/airoha/en7581_nowifi_npu_{rv32,data}.bin and selected
  via the DTS "firmware-name" property (an7581-npu-nowifi.dtsi).
endef

# Pure binary package: no configure/compile steps; install ships the
# checked-in firmware blobs from the files/ overlay.
define Build/Configure
endef

define Build/Compile
endef

define Package/airoha-en7581-nowifi-npu-firmware/install
	mkdir -p $(1)/lib/firmware/airoha
	install -m 0644 files/lib/firmware/airoha/*.bin $(1)/lib/firmware/airoha/
endef

$(eval $(call BuildPackage,airoha-en7581-nowifi-npu-firmware))
