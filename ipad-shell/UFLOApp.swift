// UFLO iPad 전시 앱 · 네이티브 껍데기 (2026-12-07)
// 상태 표시줄을 숨기고, 홈 인디케이터를 자동으로 숨기고, 화면 전체에 웹 앱을 띄운다.
// 내용은 https://dorian-17.github.io/uflo-tools/ipad/ 를 그대로 쓴다 (오프라인 캐시 포함).
//
// Xcode 새 프로젝트(iOS App · SwiftUI)의 <프로젝트명>App.swift 내용을 이 파일로 통째로 바꾸고,
// ContentView.swift 는 지운다. Info 설정은 README.md 참고.

import SwiftUI
import WebKit

@main
struct UFLOApp: App {
    var body: some Scene {
        WindowGroup {
            UFLOWebView(url: URL(string: "https://dorian-17.github.io/uflo-tools/ipad/")!)
                .ignoresSafeArea()
                .statusBarHidden(true)
                .persistentSystemOverlays(.hidden)   // 홈 인디케이터: 잠시 뒤 자동으로 숨김
                .background(Color(white: 0.9).ignoresSafeArea())
        }
    }
}

struct UFLOWebView: UIViewRepresentable {
    let url: URL

    func makeUIView(context: Context) -> WKWebView {
        let config = WKWebViewConfiguration()
        config.limitsNavigationsToAppBoundDomains = true      // Service Worker(오프라인 캐시)를 켜기 위해 필요
        config.allowsInlineMediaPlayback = true
        config.mediaTypesRequiringUserActionForPlayback = []  // 첫 화면 영상·누비 목소리 자동 재생
        config.websiteDataStore = .default()                   // 방문 기록·통계를 앱을 껐다 켜도 유지

        let web = WKWebView(frame: .zero, configuration: config)
        web.isOpaque = false
        web.backgroundColor = UIColor(white: 0.9, alpha: 1)
        web.scrollView.isScrollEnabled = false                 // 페이지 전체가 튕기지 않게 (안쪽 스크롤은 그대로 동작)
        web.scrollView.bounces = false
        web.scrollView.contentInsetAdjustmentBehavior = .never
        web.allowsLinkPreview = false
        web.load(URLRequest(url: url))
        return web
    }

    func updateUIView(_ web: WKWebView, context: Context) {}
}
