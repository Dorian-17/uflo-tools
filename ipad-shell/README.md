# UFLO iPad 原生壳 App（完全隐藏状态栏）

网页 App 去不掉时间、电量这一行；这个壳 App 用 WKWebView 全屏打开同一个网址，状态栏隐藏，底部横条自动隐藏。内容仍是 https://dorian-17.github.io/uflo-tools/ipad/ ，网页更新后 App 不用重装。

需要：一台装了 Xcode 的 Mac（没装的话先从 App Store 下载，体积很大，要预留时间）、一根 USB-C 线、一个 Apple ID（免费即可）。

## 1. 建项目（Mac）
1. Xcode → Settings → Accounts → 左下「+」→ 登录 Apple ID。
2. File → New → Project → iOS → App。
   - Product Name：`UFLO`
   - Team：选刚登录的 Apple ID（Personal Team）
   - Organization Identifier：`kr.hongik.dorian`（任意，不和别人重复即可）
   - Interface：SwiftUI；Language：Swift
3. 把 `UFLOApp.swift` 的内容整个替换成本文件夹里的 `UFLOApp.swift`；删掉 `ContentView.swift`（Move to Trash）。

## 2. 设置（点左侧蓝色项目图标 → TARGETS 下的 UFLO）
**General**
- Supported Destinations：只留 iPad（删掉 iPhone、Mac、Vision）。
- Minimum Deployments：iOS 16.0 或以上。
- Deployment Info → iPad Orientation：只勾 Landscape Left、Landscape Right；勾上 Requires full screen。

**Info**（在表格里点「+」加行）
| Key | Type | Value |
| --- | --- | --- |
| Status bar is initially hidden | Boolean | YES |
| View controller-based status bar appearance | Boolean | NO |
| WKAppBoundDomains | Array | Item 0（String）：`dorian-17.github.io` |

最后一行必须加：没有它，App 里的离线缓存不工作。

## 3. 装到 iPad
1. 用线连接 iPad，iPad 上点「신뢰」。
2. iPad：설정 → 개인정보 보호 및 보안 → 개발자 모드 → 켬（会重启，重启后再确认一次）。
3. Xcode 顶部设备选这台 iPad（UFLO），点 ▶ Run。
4. 第一次会提示开发者不受信任：iPad 설정 → 일반 → VPN 및 기기 관리 → 选你的 Apple ID → 신뢰。再从主屏打开 UFLO。
5. 打开后先联网走一遍（让 435 个文件存进 App），再开启引导式访问。

## 4. 注意
- 免费 Apple ID 签名 7 天有效，今天装可以撑过展期（到 12/12）。期间不要删 App；过期了重新连 Mac 点一次 Run 即可。
- 运营菜单的「파일로 저장」（导出 CSV）在壳 App 里可能不能用；人数在菜单里直接看。
- 待验证：顶部「•••」在壳 App 里是否还出现（引导式访问下点不动）。
- 原来的主屏网页图标可以保留作备用。
