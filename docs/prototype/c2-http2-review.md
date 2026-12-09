# C2 HTTP/2 协议复核记录

状态：**已通过人工 RFC 复核（2026-12-08）；2026-12-09 参考站对齐更新待复核签字**

## 场景

- 客户端 `192.168.1.10:49155` ↔ HTTP/2 服务器 `203.0.113.10:80`
- 路径：客户端 → 路由器 → 互联网 → 服务器
- 明文 h2c（prior knowledge）；说明生产环境通常运行在 TLS 之上
- 6 个步骤、7 个数据包：前言/SETTINGS、流 1 请求头、流 3 请求头、流 1 响应、流 3 响应、流控/关闭
- 时长：6000 ms

## 参考站说明

Protocol Explorer Alpha 当前 39 个协议中没有 HTTP/2 独立页面，只有 HTTP、HTTPS 与 QUIC（HTTP/3）。因此本协议**没有直接可对照的节点/步骤页面**，不按 HTTP 或 QUIC 的步骤强行改造；拓扑结构、步骤划分和帧序列以 RFC 9113 / RFC 7541 为依据，并在 [reference-alignment-audit.md](./reference-alignment-audit.md) 中记录例外。

## RFC 依据

- RFC 9113：HTTP/2 连接前言、帧头、SETTINGS、HEADERS、DATA、WINDOW_UPDATE、GOAWAY、流多路复用。
- RFC 7541：HPACK 头部压缩；编码块按 opaque 处理。
- RFC 9293：承载 HTTP/2 的 TCP 数据段。

## 关键断言

- 连接前言固定 24 字节：`PRI * HTTP/2.0\r\n\r\nSM\r\n\r\n`。
- SETTINGS：客户端 `MAX_CONCURRENT_STREAMS=100`、`INITIAL_WINDOW_SIZE=65535`；服务器 `MAX_FRAME_SIZE=16384`。
- 帧头：Length(24)、Type(8)、Flags(8)、R(1)、Stream ID(31)。
- 两个并发流：流 1 和流 3 的 HEADERS 使用 `END_STREAM + END_HEADERS`。
- 流 1/3 响应包含 HEADERS + DATA；DATA 使用 END_STREAM。
- HPACK 编码块 `opaque: true` 且无字段；解码后的头部仅在步骤说明中标注，不伪装成原始明文。
- WINDOW_UPDATE：流 1 增加 1024 字节；GOAWAY：last stream 3，error code 0（NO_ERROR）。
- 3 组 golden fixtures 锁定前言/SETTINGS、双流 HEADERS/DATA、流控/关闭与 TCP checksum。

## 人工复核清单

- [x] 连接前言与 SETTINGS 交换
- [x] 帧头 Length/Type/Flags/Stream ID
- [x] 流 1 与流 3 的并发/交错顺序
- [x] HEADERS/DATA flags 与 END_STREAM 语义
- [x] HPACK opaque 边界，未伪造解码明文
- [x] WINDOW_UPDATE/GOAWAY 语义
- [x] RFC 9113 / RFC 7541 条款逐项确认

复核人：唐乾诚  
复核日期：2026-12-08
