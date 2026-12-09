# C2 HTTP/1.1 协议复核记录

状态：**已通过人工 RFC 复核（2026-12-08）；2026-12-09 参考站对齐更新待复核签字**

## 场景

- 客户端 `192.168.1.10:52344` ↔ DNS 解析器 `8.8.8.8:53` / Web 服务器 `203.0.113.10:80`
- 路径：客户端 → 路由器 → 互联网 → 服务器
- 5 个步骤、7 个数据包：客户端请求、DNS 解析、TCP 连接、HTTP 交换、页面渲染（DNS 2 + TCP 3 + HTTP 2）
- 时长：5000 ms

## RFC 依据

- RFC 9110：HTTP 语义（方法、状态码、头部、正文）。
- RFC 9112：HTTP/1.1 报文分帧、请求行/状态行、头部、Content-Length、连接管理。
- RFC 9293：承载 HTTP 的 TCP 数据段。

## 关键断言

- 请求：
  - `GET / HTTP/1.1`
  - `Host: www.example.com`
  - `User-Agent: PacketLens/1.0`
  - `Accept: text/html`
  - `Connection: close`
- 响应：
  - `HTTP/1.1 200 OK`
  - `Date: Mon, 08 Dec 2026 00:00:00 GMT`（示例值）
  - `Content-Type: text/html; charset=utf-8`
  - `Content-Length: 42`
  - HTML 正文长度 42 字节，与 Content-Length 一致
  - `Connection: close`
- 关闭：
  - 客户端发送 FIN + ACK，服务器返回 ACK。
- 3 组 golden fixtures 锁定 DNS 查询/响应、请求行/主机、状态行/Content-Length/正文。
- 所有报文均为构造的教学示例，不是真实抓包。

## 人工复核清单

- [x] 请求行、状态行与 CRLF 分帧
- [x] Host/Accept/User-Agent/Connection 语义
- [x] Content-Length 与正文长度一致
- [x] Connection: close 与 FIN/ACK 关闭顺序
- [x] 未使用 Transfer-Encoding 或伪造压缩正文
- [x] RFC 9110 / RFC 9112 条款逐项确认

复核人：唐乾诚  
复核日期：2026-12-08（2026-12-09 按参考站节点/步骤规则复审）
