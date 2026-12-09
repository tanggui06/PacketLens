# C2 HTTP/3 协议复核记录

状态：**已通过人工 RFC 复核（2026-12-08）；2026-12-09 参考站对齐更新待复核签字**

## 场景

- 客户端 `192.168.1.10:49156` ↔ www.example.com `203.0.113.10:443`
- 路径：客户端 → 路由器 → 互联网 → 服务器
- 6 个步骤、10 个数据包：选择 HTTP/3、INITIAL、SERVER HELLO/证书、FINISHED + GET、响应、新网络（连接迁移）
- 时长：6000 ms

## RFC 依据

- RFC 9000：QUIC 传输、长/短头、连接 ID、包号、帧。
- RFC 9001：QUIC 与 TLS 1.3 的集成与加密级别。
- RFC 9114：HTTP/3 与 HEADERS/DATA。
- RFC 9204：QPACK。

## 关键断言

- Initial：QUIC v1 长头，DCID/SCID 各 8 字节，Packet Number 0，payload 96 字节 opaque。
- Handshake：长头，Packet Number 1，payload 64 字节 opaque。
- 1-RTT：短头，Packet Number 2，payload 48 字节 opaque。
- UDP 443，IPv4/UDP checksum 由 builder 计算并锁定。
- QUIC Length 使用 QUIC varint；Packet Number 字段为教学示例值，线上受头部保护。
- 3 组 golden fixtures：Initial、Handshake、1-RTT；断言 QUIC 头、包号、加密边界与 checksum。
- HTTP/3 HEADERS/DATA、stream ID、QPACK 作为教学说明/`HTTP3_TEACHING_FRAMES` 描述，不伪造为原始明文字段；加密 payload 保持 `opaque`。

## 已知限制

- 当前检查器只展示 QUIC 头 + opaque payload；没有“解密后的 HTTP/3/QPACK 表”UI。若需要逐帧解密表，应在 C3 增加显式标注的教学解密面板，并保留原始密文。
- 本阶段没有实现真实 QUIC 加密计算，只构造教学示例的 QUIC 头与密文长度。

## 人工复核清单

- [x] QUIC 长头/短头与 Version
- [x] DCID/SCID 与 Length varint
- [x] Packet Number 语义与保护说明
- [x] Initial/Handshake/1-RTT 加密边界
- [x] HTTP/3/QPACK 教学说明未伪装成明文
- [x] UDP 443 与 checksum
- [x] RFC 9000/9001/9114/9204 条款逐项确认

复核人：唐乾诚  
复核日期：2026-12-08（2026-12-09 按参考站节点/步骤规则复审；合并包拆分为独立数据包）
