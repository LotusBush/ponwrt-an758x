# Airoha EN7581 NPU firmware, MT7916 variant - built from ClankerNPU
# Airoha EN7581 NPU firmware, MT7916 variant - built from ClankerNPU
# Full datapath image including MT7916 (kite) WiFi RX/BA offload for
# HG5585F-class boards. Rebuild: make SOC=AN7581 WIFI=MT7916 in work/refs/ClankerNPU.
# the two .bin outputs into files/lib/firmware/airoha/ (see NPU-PORT md).
include $(TOPDIR)/rules.mk

PKG_NAME:=airoha-en7581-mt7916-npu-firmware
PKG_VERSION:=2026.12.05
PKG_RELEASE:=3

PKG_MAINTAINER:=saiban <saiban@ponwrt>
PKG_LICENSE:=GPL-2.0-or-BSD-2-Clause
PKG_FILES_CHECKSUMS:=1

include $(INCLUDE_DIR)/package.mk

define Package/airoha-en7581-mt7916-npu-firmware
  SECTION:=firmware
  CATEGORY:=Firmware
  TITLE:=Airoha EN7581 NPU firmware (ClankerNPU, MT7916)
  DEPENDS:=@TARGET_airoha
  URL:=https://github.com/ClankerConstruction/ClankerNPU
  CONFLICTS:=airoha-en7581-npu-firmware
endef

define Package/airoha-en7581-mt7916-npu-firmware/description
  RISC-V NPU datapath firmware for AN7581, MT7916 variant (no WiFi
  datapath; init + tunnel offload + TR-471), cross-built from
  ClankerConstruction/ClankerNPU. Installed as
  /lib/firmware/airoha/en7581_mt7916_npu_{rv32,data}.bin and selected
  via the DTS "firmware-name" property (an7581-npu-mt7916.dtsi).
endef

# Pure binary package: no configure/compile steps; install ships the
# checked-in firmware blobs from the files/ overlay.
define Build/Configure
endef

define Build/Compile
endef

define Package/airoha-en7581-mt7916-npu-firmware/install
	mkdir -p $(1)/lib/firmware/airoha
	install -m 0644 files/lib/firmware/airoha/*.bin $(1)/lib/firmware/airoha/
endef

$(eval $(call BuildPackage,airoha-en7581-mt7916-npu-firmware))
