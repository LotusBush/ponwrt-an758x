# Airoha EN7581 NPU firmware, NOWIFI variant - built from ClankerNPU
#
# The safe bring-up image: init + tunnel offload + TR-471 cores only,
# WiFi paths compiled out. Intended for Ethernet/PON-only offload
# (XG-040G-MD and any AN7581 board without an Airoha-offloaded WiFi chip).
#
#   make SOC=AN7581 WIFI=NOWIFI CROSS=riscv-none-elf-
# from ClankerConstruction/ClankerNPU (main, unlicensed upstream; sources
# carry per-file SPDX headers, see work/NPU-PORT-2026-12-05.md).
#
# File names are variant-specific so the driver loads this image only via
# the "firmware-name" property (target/linux/airoha/dts/an7581-npu-nowifi.dtsi);
# the driver default name keeps pointing at the stock package files.

include $(TOPDIR)/rules.mk

PKG_NAME:=airoha-en7581-nowifi-npu-firmware
PKG_VERSION:=2026.12.05
PKG_RELEASE:=1

PKG_MAINTAINER:=saiban <saiban@ponwrt>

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
  ClankerConstruction/ClankerNPU. Installs
  /lib/firmware/airoha/en7581_nowifi_npu_rv32.bin and
  /lib/firmware/airoha/en7581_nowifi_npu_data.bin, loaded through the
  device tree firmware-name property of the npu node.
endef

define Package/airoha-en7581-nowifi-npu-firmware/install
	$(INSTALL_DIR) $(1)/lib/firmware/airoha
	$(CP) \
		$(PKG_BUILD_DIR)/src/en7581_nowifi_npu_rv32.bin \
		$(PKG_BUILD_DIR)/src/en7581_nowifi_npu_data.bin \
		$(1)/lib/firmware/airoha
endef

define Package/airoha-en7581-nowifi-npu-firmware/conffiles
/lib/firmware/airoha/en7581_nowifi_npu_rv32.bin
/lib/firmware/airoha/en7581_nowifi_npu_data.bin
endef

$(eval $(call BuildPackage,airoha-en7581-nowifi-npu-firmware))
