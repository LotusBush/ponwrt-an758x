# Airoha EN7581 + MT7916 (kite) NPU firmware - built from ClankerNPU
#
# Binary package carrying the RISC-V NPU firmware built with
#   make SOC=AN7581 WIFI=MT7916 CROSS=riscv-none-elf-
# from ClankerConstruction/ClankerNPU (main, unlicensed upstream; sources
# carry per-file SPDX headers, see work/NPU-PORT-2026-12-05.md).
#
# File names carry the MT7916 variant so the package can coexist with the
# linux-firmware stock en7581 packages; the npu driver picks them up via
# the "firmware-name" property (target/linux/airoha/dts/an7581-npu-mt7916.dtsi,
# supported by patches-6.18/123-v7.0-net-airoha-npu-Add-the-capability-to-read-firmware-n.patch).

include $(TOPDIR)/rules.mk

PKG_NAME:=airoha-en7581-mt7916-npu-firmware
PKG_VERSION:=2026.12.05
PKG_RELEASE:=1

PKG_MAINTAINER:=saiban <saiban@ponwrt>

include $(INCLUDE_DIR)/package.mk

define Package/airoha-en7581-mt7916-npu-firmware
  SECTION:=firmware
  CATEGORY:=Firmware
  TITLE:=Airoha EN7581+MT7916 NPU firmware (ClankerNPU)
  DEPENDS:=@TARGET_airoha
  URL:=https://github.com/ClankerConstruction/ClankerNPU
  CONFLICTS:=airoha-en7581-npu-firmware
endef

define Package/airoha-en7581-mt7916-npu-firmware/description
  RISC-V NPU datapath firmware for AN7581 with the MT7916 (kite) WiFi
  offload variant, cross-built from ClankerConstruction/ClankerNPU.
  Installs /lib/firmware/airoha/en7581_MT7916_npu_rv32.bin and
  /lib/firmware/airoha/en7581_MT7916_npu_data.bin, loaded through the
  device tree firmware-name property of the npu node.
  Conflicts with the stock NPU firmware packages: only one NPU image
  family may be installed at a time.
endef

define Package/airoha-en7581-mt7916-npu-firmware/install
	$(INSTALL_DIR) $(1)/lib/firmware/airoha
	$(CP) \
		$(PKG_BUILD_DIR)/src/en7581_MT7916_npu_rv32.bin \
		$(PKG_BUILD_DIR)/src/en7581_MT7916_npu_data.bin \
		$(1)/lib/firmware/airoha
endef

define Package/airoha-en7581-mt7916-npu-firmware/conffiles
/lib/firmware/airoha/en7581_MT7916_npu_rv32.bin
/lib/firmware/airoha/en7581_MT7916_npu_data.bin
endef

$(eval $(call BuildPackage,airoha-en7581-mt7916-npu-firmware))
