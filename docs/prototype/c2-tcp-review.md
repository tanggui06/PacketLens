# C2 TCP 协议复核记录

状态：**已通过人工 RFC 复核（2026-12-08）**

## 场景

- 客户端 `192.0.2.10:49152` ↔ Web 服务器 `198.51.100.20:80`
- 路径：客户端 → 路由器 → 互联网 → 服务器
- 9 个步骤、9 个数据包：SYN、SYN-ACK、ACK、数据、ACK、主动 FIN、被动 ACK、被动 FIN、最终 ACK
- 时长：9000 ms

## RFC 依据

- RFC 9293：TCP 首部、标志位、序号/确认号、三次握手、四次挥手、MSS 选项。
- RFC 791：IPv4 首部与校验和。
- IEEE 802.3 §3.1：Ethernet II 帧。

## 关键断言

- SYN：`seq = 0x1a2b3c4d`，`ack = 0`，标志 `SYN`，MSS 1460。
- SYN-ACK：`seq = 0x5e6f7a8b`，`ack = 0x1a2b3c4d + 1`，标志 `SYN, ACK`。
- ACK：`seq = 0x1a2b3c4d + 1`，`ack = 0x5e6f7a8b + 1`。
- 数据：12 字节 opaque 负载，`PSH, ACK`；服务器 ACK 的 `ack = 客户端 ISN + 1 + 12`。
- 主动 FIN：`seq = 客户端 ISN + 1 + 12`，`FIN, ACK`；后续 ACK 为 `+1`。
- 被动 FIN：`seq = 服务器 ISN + 1`，`FIN, ACK`；最终 ACK 为 `服务器 ISN + 2`。
- 3 组 golden fixtures 锁定长度、标志、Seq/Ack、TCP checksum；数据包应用层 `opaque: true` 且无伪造字段。

## 人工复核清单

- [x] 三次握手与四次挥手状态迁移
- [x] Seq/Ack 算术与边界
- [x] 标志组合与 MSS 选项
- [x] 窗口字段与校验和
- [x] opaque 负载未伪造明文
- [x] RFC 9293 条款逐项确认

复核人：唐乾诚  
复核日期：2026-12-08
