# 路线 B 车道：HG5585F-CU/CT 主线 6.18 基座与移植清单

> saiban / 2026-12-04。仅建树 + 移植清单 + 补丁准备，**不 build**。
> 决策依据全文：`digests/2026-12-04-route-decision-wifi-npu.md`（路线 B = 主线 6.18 + mt76 + ClankerNPU）。
> 工程约定：`/home/work/firmware/工程提示词.txt`。记忆纪律：下结论前先查 MEMORY.md / memory/*.md。

---

## 1. 基座（base）

- **来源**：`pbs05/ponwrt` @ master，commit `f6977f2947eb355b106470354feae3d14868fbdd`（kernel 6.18，LuCI Master 26.013，author date 2026-11-16）。
- **获取方式**：`cp -a /home/work/pon-study/ref-61555012/ponwrt-master`（该参考树 origin=pbs05/ponwrt，partial clone blob:none），随后 `git fetch origin master` 校验同源。
- **树路径**：`/home/work/pontrees/ponwrt-mainline`（`/home/work` 独立 492G 盘；不占 96G 根盘；不碰 `/home/work/pontrees/openwrt-21.02` 另一车道）。
- **分支**：`ponwrt-mainline-hg5585f`。
- **首个 commit**：`582b5d1f1 lane-b: record baseline pbs05/ponwrt f6977f29 (6.18) for HG5585F`（基线锚点，work/BASELINE.md）。
- **git 身份**：user.name=saiban / user.email=saiban@ponwrt。
- 参考树 `pon-study/ref-61555012` 已存在且够用（同源 pbs05/ponwrt 6.18），无需重新 clone。

## 2. HG5585F-CU/CT 目标确认（基座原生带，无需新增）

- **设备定义**：`target/linux/airoha/image/an7581.mk`
  - `Device/fiberhome_hg5585f-common`：`KERNEL_LOADADDR := 0x8a000000`、`FitImageLzma`、`KERNEL := kernel-bin | gzip`、`BLOCKSIZE := 128k`、`PAGESIZE := 2048`、`UBOOTENV_IN_UBI := 1`、`KERNEL_IN_UBI := 1`。
  - 四个 variant：`fiberhome_hg5585f-cu` / `-ct` / `-cu-usb-sfp` / `-ct-usb-sfp`。
  - DEVICE_PACKAGES 已含 `kmod-mt7915e kmod-mt7916-firmware wpad-openssl kmod-airoha-paged-bosa kmod-airoha-xpon airoha-ponctl airoha-pond`（MT7916D + PON 全栈）。
- **DTS**：`target/linux/airoha/dts/an7581-fiberhome-hg5585f-{common,cu-common,ct-common,cu,ct,cu-usb-sfp,ct-usb-sfp}.dts*`。
  - `memory@80000000` reg=`<0x0 0x80000000 0x0 0x20000000>`（512MB）。
  - `&npu { status="okay"; }`、`&eth`/`&gdm1`/`&switch`/`&gsw_port2..4`（lan2/lan3/lan4）全 okay。
  - WiFi：`wifi@0,0 { compatible="mediatek,mt76"; ... airoha,npu=&npu; airoha,eth=&eth; }`（双 PCIe，MT7916 走主线 mt76 开源驱动）。
- **结论**：HG5585F-CU/CT 设备、DTS、MT7916(mt76)、PON 包在基座里**全部原生存在**。路线 B 的板级 bring-up = 🟢（pbs05 已带）。

## 3. 清单 A — Enceka/ponwrt（HG5585F PON + NPU 全流程）

- **仓库**：`Enceka/ponwrt` @ master，共 **780 commits**（GitHub API `links.last=780`），pushed_at 2026-12-03。默认分支 master。
- **主题**：page1（最新 100 次）里 87 次命中 PON/NPU/PPE/TCAM/GDM/QDMA/flowcookie 关键词 —— 这是一条**专门在 HG5585F 上啃 PON+NPU 卸载**的主线工作流，与我们目标完全同板同内核。
- **提交结构分类**（Enceka 把「可移植驱动补丁」和「私有测试脚手架」严格分开）：
  - **通用驱动补丁（可移植，进树）**：文件在 `target/linux/airoha/patches-6.18/999-z*`（airoha 驱动）与 `target/linux/generic/pending-6.18/*`（通用内核）。命名 `999-z<letter>` 保证**排在 pbs05 的 0xx–9xx 之后**应用。
  - **板级/机型相关**：`target/linux/airoha/hg5585f-ct/prepare-overlay.sh`（他自己的镜像 overlay 打包脚本）、`package/firmware/hg5585f-ct-npu-firmware/*`（CT 板烧死的 PON full-image payload，含 SHA256SUMS.pon-full / pon-full.json）。
  - **测试脚手架（不可移植，勿进树）**：全部在 `target/linux/airoha/tests/*`（`host_stubs.h`、`verify.py`、`*_test.c`、`npu_bank1/`、`npu_ingress*/`、`npu_flow_observe/`、`pon_offload/`）。这是他本地的 RAM-boot 验证夹具，不合并。
  - **文档（参考）**：`docs:*` 与各 `tests/*/README.md`。

### A.1 关键可移植驱动提交（hash + 标题 + 文件 + 分类）

| hash | 标题 | 落点文件 | 分类 |
|---|---|---|---|
| `26f0e58534` | kernel: offload hairpin bridge forwarding between Wi-Fi stations | `target/linux/generic/pending-6.18/675-15-bridge-offload-hairpin-forwarding-between-stations.patch`（+60/-0，1文件） | 通用驱动（pending-6.18，非 airoha 专属） |
| `1570efaf06` | airoha: associate CPU PON ingress identity with flow cookies | `patches-6.18/999-zz-net-airoha-observe-pon-ingress-flow-identity.patch`（+1316；余为 tests/） | 通用驱动 |
| `355182146d` | net: route PON NPU ingress with persistent CPU coverage | `patches-6.18/999-zm-...route-covered-pon-npu-ingress.patch` + `999-zo-...retain-pon-coverage-on-route-failure.patch` | 通用驱动（PON NPU ingress 双补丁） |
| `45e8366541` | net: honor PON TCAM masks when verifying hardware rows | `patches-6.18/999-zl-...mask-unused-pon-tcam-readback.patch` | 通用驱动（PON TCAM 掩码） |
| `4f619577d0` | net: defer rebuilt NPU startup until provider binding | `patches-6.18/999-zi-...start-rebuilt-npu-after-binding.patch` | 通用驱动（NPU 启动序） |
| `f13a2f8ac9` | net: airoha: configure PPE1 CPU return port for GDM2 | `patches-6.18/999-zs-...set-ppe1-gdm2-default-cpu-port.patch` | 通用驱动（PPE1/GDM2） |
| `aecf8f1536` | firmware: add pinned HG5585F PON full-image payload package | `package/firmware/hg5585f-ct-npu-firmware/*` | 板级/固件数据 |

> 其余 page1 提交（`net:`/`net: airoha:`/`airoha:` 前缀的 production GPON lifecycle、bank0/bank1、AUTH reinjection、ER service、NPU owner/teardown/transport 等约 50+ 条）是同一 PON+NPU 主题的可移植驱动补丁，按需取用；`test:`/`build: package ... validation` 前缀一律是他的验证脚手架/打包，不移植。

### A.2 已备补丁文件（work/patches/，本次 staging）

- `0001-enceka-26f0e58534-...hairpin-bridge-forwarding.patch` ← 26f0e58（已核对 = 上游 API patch 正文，+60/-0）。
- `0003-enceka-999-zm-...route-covered-pon-npu-ingress.patch`
- `0004-enceka-999-zo-...retain-pon-coverage-on-route-failure.patch`
- `0005-enceka-999-zl-...mask-unused-pon-tcam-readback.patch`
- `0006-enceka-999-zi-...start-rebuilt-npu-after-binding.patch`
- `0007-enceka-999-zs-...set-ppe1-gdm2-default-cpu-port.patch`
- `0008-enceka-999-zz-...observe-pon-ingress-flow-identity.patch`

> 部署约定：进树时**保留 Enceka 原始文件名与路径**（`patches-6.18/999-z*`、`pending-6.18/675-15-*`），以维持其 `999-z<letter>` 排序语义（排在 pbs05 基座补丁之后）。0001 应放回 `target/linux/generic/pending-6.18/675-15-bridge-offload-hairpin-forwarding-between-stations.patch`。

## 4. 清单 B — LGA1150/ponwrt（HG5585F MT7916 WiFi affinity）

- **仓库**：`LGA1150/ponwrt`（fork of pbs05），@ master。
- **提交 `70d8c19bed99ea687b41d85ef4738dfc935a7eb4`**（PR #117 `wuziwei/pr/hg5585f-mt7916-wifi-affinity`，已 merge）：
  - 标题：`airoha: an7581: pin MT7916 TX and NAPI workers across cores on HG5585F`。
  - 4 文件（+84/-0），**纯用户态 base-files，非内核**：
    - `target/linux/airoha/an7581/base-files/etc/hotplug.d/net/99-mt7916-cpu-affinity`
    - `target/linux/airoha/an7581/base-files/etc/init.d/mt7916_affinity`
    - `target/linux/airoha/an7581/base-files/etc/uci-defaults/99-mt7916-cpu-affinity`
    - `target/linux/airoha/an7581/base-files/usr/libexec/mt7916-cpu-affinity.sh`
  - 作用：把 MT7916 的 TX 队列与 NAPI softirq worker 跨核绑定，减少 CPU 抖动、提升 WiFi 吞吐。
- **已备补丁**：`0002-lga1150-70d8c19be-...mt7916-tx-napi-affinity-hg5585f.patch`（128 行，含 git 头，4 文件 create 全）。
- **分类**：板级/用户态调优（WiFi affinity），可直接落到我们树 `target/linux/airoha/an7581/base-files/`。
- 参考（未取）：LGA1150 另有 `ebab847e2` RTL8221B LED、`078e804ef` bridge flowtable 6.18.60 刷新、PR#120 AN4475-G2 板级 —— 与本目标无关，仅备查。

## 5. 清单 C — ClankerNPU（AN7581 NPU 裸机固件，kite=MT7916）

- **仓库**：`ClankerConstruction/ClankerNPU` @ main（RISC-V RV32IMC 裸机固件，8 hart 轮询，无 OS/MMU）。已 clone 解包到 `work/refs/ClankerNPU`（codeload tarball，174KB）。
- **平台对应（README 变体表）**：HG5585F = **AN7581 + MT7916 = kite 数据通路**。目标变体 **`SOC=AN7581 WIFI=MT7916`**。
- **构建配方（Makefile/README）**：
  - 工具链：`riscv64-unknown-elf-gcc`（实测 GCC 14.2）；ARCH=`-march=rv32imc_zicsr_zifencei -mabi=ilp32`。
  - 单变体：`make SOC=AN7581 WIFI=MT7916`；全部 11 变体：`make all-variants`。
  - **WIFI=NOWIFI 先行验证模式**：`make SOC=AN7581 WIFI=NOWIFI` → 只构建 init + tunnel offload + TR-471（core0/core2/core3），**不碰 WiFi**。这是「先验证 NPU+PPE+`[HW_OFFLOAD]` 再开 WiFi 卸载」的安全路径（Li-tian-suo 在 AN7583 同法点亮过 `eth->npu`+`[HW_OFFLOAD]`）。
  - 输出 `build/AN7581_MT7916/`：`npu_rv32.bin`（代码+rodata → DRAM 0x84000000）、`npu_data.bin`（init data → SRAM 0x3E900000）、`firmware.elf`、`firmware.map`。
  - 可选 flag：`CLANKER=1`（配 Clanker 宿主驱动）、`NPUTX=0`（只 stage 不写 WiFi tx ring）、`NPUDBG=1`/`PROF=1`（调试/剖析）。
- **集成方式（写清单，本轮不编）**：
  1. **构建**：装 riscv64 工具链后 `make SOC=AN7581 WIFI=MT7916` → 取 `build/AN7581_MT7916/{npu_rv32.bin,npu_data.bin}`。
  2. **打包**：在 `package/firmware/linux-firmware/airoha.mk` 新增 `Package/airoha-en7581-mt7916-npu-firmware`（照抄 `airoha-en7581-mt7996-npu-firmware` 段），install 为 `/lib/firmware/airoha/en7581_MT7916_npu_{rv32,data}.bin`。基座现有 `airoha-en7581-npu-firmware`(MT7992) 与 `airoha-en7581-mt7996-npu-firmware`，**无 MT7916 包 → 必须新增**。
  3. **DTS**：新增 `target/linux/airoha/dts/an7581-npu-mt7916.dtsi`（见 §6.2）。
  4. **设备包**：hg5585f-common 的 DEVICE_PACKAGES 加 `airoha-en7581-mt7916-npu-firmware`。
- **kite 通路要点（docs/wifi-kite.md）**：
  - rx ring **每频段 1536 描述符 × 16B**，共享 SRAM block type 1；2.4G 与 5G 各一。
  - **AN7581 无 BMGR**：rx buffer id 来自**软件池**（两频段共用）—— 对应上游提交 `wifi: kite: take AN7581 rx ids from the software pool`。
  - 每频段一个 PCIe inbound window：AN7581 用 `PCIE0_MAC_BASE + 0x8030`（AN7552 才用 PCIE0_WIN_*/PCIE1_WIN_*）。
  - interface id = 频段号：0=2.4G，1=5G。
  - BA 重排窗口逐 station/TID 维护（`npu_wifi_ba.c`）。
- **关键约束/坑（写死）**：
  - **`HAS_NPU_WIFI_TX` 对 AN7581+MT7916 = 关**（`npu_config.h:73`：`(AN7581 && !MT7916) || (AN7583 && eagle)` 才置位）→ **本板无 host→NPU WiFi TX ring**。⇒ NPU 支持 WiFi→有线下行卸载（TDMA→PPE）+ BA 重排；**有线上行（LAN→WiFi）不经 NPU tx ring**。station↔station hairpin 卸载的实际数据通路方向需在实机核验（Enceka 26f0e58 在 HG5585F 实测 298/403Mbps，走的是 PPE flowtable 层）。
  - 加载地址一致性：`npu_rv32.bin`→DRAM 0x84000000 = 我们树 `an7581.dtsi:33 npu-binary@84000000`（主线条目）；`npu_data.bin`→SRAM 0x3E900000（NPU 内部 SRAM，宿主驱动写入，非 host DT reserved-memory）。二者自洽。
  - 上游按 **stock image** 对齐 AN7581（`ppe: AN7581 FOE table spans both PPEs, as the stock image`、`tdma: TDMA rx on AN7581 eagle, as the stock image`、`wifi: kite: take AN7581 rx ids from the software pool`）—— 与 QWRT 完美驱动同源语义。

## 6. LANE-B-NOTES 关键结论（对照本树已验证经验）

### 6.1 FIT + UBI 启动链（loadaddr 0x8a000000）
- 来自 `an7581.mk`：`KERNEL_LOADADDR=0x8a000000` + `KERNEL=kernel-bin|gzip` + `FitImageLzma` + `KERNEL_IN_UBI=1` + `UBOOTENV_IN_UBI=1` + `IMAGES=sysupgrade.itb`。
- `IMAGE/sysupgrade.itb := append-kernel | fit gzip $(KDIR)/image-$(DEVICE_DTS).dtb external-static-with-rootfs | append-metadata`。
- **沿用 5.4.55 车道（v58.x）已在该板验证的 FIT+UBI 定案**：
  - 这块板 u-boot 的 FIT config gate **强制 config 引用一个 `type=filesystem` 镜像**（`external-static-with-rootfs` 满足）；手写 ITS 剥掉 rootfs → 被拒（`Firmware configuration has no root filesystem`）。
  - u-boot **不消费 ramdisk 节点** → 「ramdisk root」方案在本板死路；正确形态 = kernel+fdt(+filesystem 满足 gate) 放 UBI，root 走分区/UBI 契约。
  - **工程提示词规则 11**：不改 u-boot 启动方式，只适配。loadaddr 0x8a000000 保持，不动。
- 注意（监控项）：`npu_pkt` 保留区起于 0x8a000000，与 kernel loadaddr 同址；但 `npu_binary@0x84000000` + 512MB RAM 布局下 pbs05 已能启动，沿用即可，实机关注 kernel 解压是否踩该保留区。

### 6.2 DTS 需求（npu-wlan 内存区是否需要 kite 变体）
- `an7581-npu-wlan.dtsi`（eagle/kite 共用）定义 4 个 no-map 保留区：`npu_pkt@8a000000`(44MB)、`npu_txpkt@8cc00000`(64MB)、`npu_txbufid@90c00000`、`npu_ba@90c06800`(2MB)；`&npu` 经 `memory-region-names="binary","pkt","tx-pkt","tx-bufid","ba"` 引用。`npu_binary@84000000` 在 `an7581.dtsi:33`（基座已含）。
- **eagle 变体已有**：`an7581-npu-mt7992.dtsi`、`an7581-npu-mt7996.dtsi`（各 `#include an7581-npu-wlan.dtsi` + `firmware-name=...`）。
- **kite 变体缺失**：**无 `an7581-npu-mt7916.dtsi`**，且 `hg5585f-common.dtsi` **未 include 任何 npu-wlan dtsi** ⇒ HG5585F 当前**未预留 NPU WiFi 卸载内存区、未指定 MT7916 固件名**。
- **结论/待办**：**需要新增 kite 薄变体** `an7581-npu-mt7916.dtsi`——`#include "an7581-npu-wlan.dtsi"`（内存区本身 kite/eagle 通用，**无需单独 kite 内存区 dtsi**），再 `&npu { firmware-name = "airoha/en7581_MT7916_npu_rv32.bin", "airoha/en7581_MT7916_npu_data.bin"; }`。从 `an7581-npu-mt7992.dtsi` 复制改名即可。然后在 `hg5585f-common.dtsi` `#include` 它。**这是路线 B 板级唯一 DTS 缺口**。

### 6.3 u-boot 约束（FIT 只适配不改启动方式）
- 维持本板 FIT+UBI 既定契约（§6.1）：config 必含 filesystem 型引用；不引 ramdisk；不改启动方式（工程提示词规则 11）。
- NPU 固件加载地址（0x84000000 / SRAM 0x3E900000）是**宿主 airoha-npu 驱动**行为，与 kernel FIT loadaddr（0x8a000000）是两回事，勿混。
- 主线 6.18 内核仍由同一 u-boot 引导（kernel+fdt 从 UBI），FIT 适配层零改动即可复用 5.4.55 车道的固化成果（framing / board gate / filesystem gate / root 契约）。

## 7. 下一步构建计划（等 v57.5/v58.x 构建窗口结束，避 -j50 争用）

> 当前禁止 `make defconfig`/全量构建（另一 openwrt-21.02 车道在跑）。本车道先起构建的条件 = 对方构建窗口结束。

1. **装 riscv 工具链**：`apt-get install gcc-riscv64-unknown-elf`（或 xpack），`riscv64-unknown-elf-gcc --version` 验证。
2. **ClankerNPU 构建（先验 NOWIFI）**：`make SOC=AN7581 WIFI=NOWIFI` → 确认 `build/AN7581_NOWIFI/{npu_rv32.bin,npu_data.bin}` 生成；再 `make SOC=AN7581 WIFI=MT7916`。
3. **落 DTS 缺口**：新增 `an7581-npu-mt7916.dtsi` + `hg5585f-common.dtsi` include（§6.2）。
4. **落固件包**：`airoha.mk` 新增 MT7916 包 + hg5585f DEVICE_PACKAGES 加入。
5. **落移植补丁**：把 `work/patches/` 的 Enceka `999-z*` / `675-15-*` 与 LGA1150 base-files 按原始路径放进树（保留文件名排序）。
6. **首次 6.18 构建闸门**：`make defconfig HG5585F-CU` → 首次 `-j50` 构建 → 验收判据：① `EXIT=0`；② 新代码出现在 `build_dir/.../linux-6.18/`（或 base-files）；③ 镜像 SHA ≠ 上一版；④ DTB 含 npu-wlan 保留区 + MT7916 firmware-name；⑤ 生成 `an7581_MT7916_npu_*.bin` 固件包。
7. **运行期验收（实机，后续）**：`ip add` 不挂；`/sys/kernel/debug/ppe/config` `npu_attached:1`；conntrack `[HW_OFFLOAD]`；WiFi station↔station 走硬件流表（Enceka 26f0e58 量级）；先 NOWIFI 验 NPU+PPE 再开 WiFi 卸载。

## 8. 产物索引
- 分支/commit：`ponwrt-mainline-hg5585f` @ `582b5d1f1`（基线）。
- 补丁：`work/patches/0001..0008`（2 命名 + 6 Enceka 可移植驱动）。
- 参考树：`work/refs/ClankerNPU`（codeload tarball 解包）。
- 本文：`work/LANE-B-NOTES.md`。

## mainline image rebuild gotchas (2026-12-05)
- `make target/linux/rebuild` is NOT a valid target in this tree (toplevel Error 1). Use `make target/linux/clean` then full `make -j50`.
- After adding a package, incremental `make` updates rootfs staging + rootfs-cache key, but per-device `root.squashfs+pkg=<hash>`/itb may NOT regenerate (stamps stay "up to date"); bin/targets itb stays stale. Force with target/linux/clean.
- Verify chain after theme change: bin/packages apk -> root-airoha stamp + www/luci-static/<theme> -> rootfs-cache key -> new root.squashfs+pkg -> bin itb sha.
- `make target/linux/clean` is a NO-OP in this tree too (seconds, nothing removed). Force image rebuild by `rm -rf build_dir/target-*/linux-<subtarget>_<device>` then full make.
