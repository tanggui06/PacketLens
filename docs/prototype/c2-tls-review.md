# C2 TLS 协议复核记录

状态：**已通过人工 RFC 复核（2026-12-08）**

## 场景

- 客户端 `192.0.2.10:49153` ↔ HTTPS 服务器 `198.51.100.20:443`
- 路径：客户端 → 路由器 → 互联网 → 服务器
- 6 个步骤、6 个数据包：ClientHello、ServerHello、加密握手、客户端 Finished、加密应用数据、close_notify
- 时长：6000 ms

## RFC 依据

- RFC 8446：TLS 1.3 握手、TLS Record、加密边界、close_notify。
- RFC 9293：承载 TLS 的 TCP 数据段。
- RFC 791 / IEEE 802.3：IPv4 / Ethernet II。

## 关键断言

- ClientHello：
  - TLS Record content type 22（handshake），legacy_version 0x0303。
  - handshake type 1，handshake length 161。
  - SNI `example.com`。
  - cipher suite `0x1301`（TLS_AES_128_GCM_SHA256）。
  - supported_versions 0x0304，x25519 key share，ALPN `h2`。
- ServerHello：
  - handshake type 2，handshake length 118。
  - TLS 1.3、cipher suite 0x1301、x25519 key share、会话 ID echo。
- 加密握手 / 客户端 Finished / 应用数据 / close_notify：
  - 外层 content type 23（application_data）。
  - 负载层 `opaque: true`，字段为空，不伪造 EncryptedExtensions/Certificate/CertificateVerify/Finished 明文。
  - close_notify 不显示为明文 alert。
- 3 组 golden fixtures 锁定 record length、handshake length、content type、TCP checksum。
- 所有包均为构造的教学示例，不使用真实抓包或真实证书。

## 人工复核清单

- [x] TLS 1.3 1-RTT 握手顺序
- [x] ClientHello / ServerHello 字段与长度
- [x] SNI、supported_versions、key_share、ALPN
- [x] 加密边界与 opaque 负载
- [x] close_notify 加密告警语义
- [x] RFC 8446 条款逐项确认

复核人：唐乾诚  
复核日期：2026-12-08
