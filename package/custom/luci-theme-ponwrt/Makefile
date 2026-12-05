#
# PonWrt Optics — LuCI theme for PonWrt (HG5585F / AN7581)
#
# This is free software, licensed under the Apache License, Version 2.0.
#

include $(TOPDIR)/rules.mk

LUCI_TITLE:=PonWrt Optics Theme
LUCI_DEPENDS:=

PKG_VERSION:=1.0.0
PKG_RELEASE:=20261104
PKG_LICENSE:=Apache-2.0

# Ship template source across stable and snapshot runtimes (same rationale
# plain .ut text is deployed; bytecode cache is build-host specific).
LUCI_MINIFY_CSS:=0
LUCI_MINIFY_UT:=0

include $(TOPDIR)/feeds/luci/luci.mk

# call BuildPackage - OpenWrt buildroot signature
