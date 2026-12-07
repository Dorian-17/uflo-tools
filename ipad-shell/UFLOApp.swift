// UFLO iPad 전시 앱 · 네이티브 껍데기 (2026-12-07 v6)
// 상태 표시줄 숨김, 홈 인디케이터 자동 숨김, 화면 꺼짐 방지, 소리 항상 재생.
// 내용은 https://dorian-17.github.io/uflo-tools/ipad/ 를 그대로 쓴다 (오프라인 캐시 포함).

import SwiftUI
import WebKit
import AVFoundation

@main
struct UFLOApp: App {
    init() {
        // 소리: 무음 설정·다른 앱과 상관없이 영상·누비 목소리가 나오게
        try? AVAudioSession.sharedInstance().setCategory(.playback, mode: .default, options: [])
        try? AVAudioSession.sharedInstance().setActive(true)
    }

    var body: some Scene {
        WindowGroup {
            UFLOWebView(url: URL(string: "https://dorian-17.github.io/uflo-tools/ipad/")!)
                .ignoresSafeArea()
                .statusBarHidden(true)
                .persistentSystemOverlays(.hidden)
                .defersSystemGestures(on: .all)   // 가장자리 스와이프(홈·제어 센터·알림)를 한 번에 안 먹게: 두 번 밀어야 반응
                .background(Color(white: 0.9).ignoresSafeArea())
                .onAppear { UIApplication.shared.isIdleTimerDisabled = true; UIScreen.main.brightness = 0.85 }   // 화면 꺼짐 방지 + 밝기 85% (12/07 사용자: 100%는 너무 밝음)
        }
    }
}

final class UFLOLog: NSObject, WKScriptMessageHandler {
    func userContentController(_ c: WKUserContentController, didReceive m: WKScriptMessage) {
        print("[UFLO] \(m.body)")
    }
}

struct UFLOWebView: UIViewRepresentable {
    let url: URL

    // 페이지 쪽 오류·영상·소리 상태를 Xcode 콘솔로 보낸다 (문제 진단용)
    static let probe = """
    (function(){
      const send = (...a) => { try { webkit.messageHandlers.uflo.postMessage(a.map(String).join(' ')); } catch (e) {} };
      const ce = console.error; console.error = (...a) => { send('console.error', ...a); ce.apply(console, a); };
      addEventListener('error', e => send('error', e.message, e.filename, e.lineno), true);
      addEventListener('unhandledrejection', e => send('rejection', e.reason));
      const watch = v => ['play','playing','pause','stalled','waiting','error','loadeddata'].forEach(t =>
        v.addEventListener(t, () => send('video', t, (v.currentSrc || '').split('/').pop(), v.error ? v.error.code : '')));
      new MutationObserver(() => document.querySelectorAll('video:not([data-w])').forEach(v => { v.dataset.w = 1; watch(v); }))
        .observe(document, { childList: true, subtree: true });
      const AC = window.AudioContext || window.webkitAudioContext;
      if (AC) window.AudioContext = class extends AC { constructor(...a) { super(...a); send('audio', 'created', this.state);
        this.addEventListener('statechange', () => send('audio', 'state', this.state)); } };
      setTimeout(() => send('sw', !!(navigator.serviceWorker && navigator.serviceWorker.controller)), 8000);
    })();
    """

    func makeUIView(context: Context) -> WKWebView {
        let config = WKWebViewConfiguration()
        config.limitsNavigationsToAppBoundDomains = true      // Service Worker(오프라인 캐시)용
        config.allowsInlineMediaPlayback = true
        config.mediaTypesRequiringUserActionForPlayback = []  // 자동 재생
        config.websiteDataStore = .default()
        config.userContentController.add(UFLOLog(), name: "uflo")
        config.userContentController.addUserScript(WKUserScript(source: Self.probe, injectionTime: .atDocumentStart, forMainFrameOnly: true))

        let web = WKWebView(frame: .zero, configuration: config)
        if #available(iOS 16.4, *) { web.isInspectable = true }
        web.isOpaque = false
        web.backgroundColor = UIColor(white: 0.9, alpha: 1)
        web.scrollView.isScrollEnabled = false
        web.scrollView.bounces = false
        web.scrollView.contentInsetAdjustmentBehavior = .never
        web.allowsLinkPreview = false
        web.load(URLRequest(url: url))
        // 사용법 유도 시작/종료 등으로 앱이 잠깐 비활성화됐다가 돌아오면: 오디오 세션 다시 켜고, 영상·소리 이어서 재생
        context.coordinator.token = NotificationCenter.default.addObserver(forName: UIApplication.didBecomeActiveNotification, object: nil, queue: .main) { [weak web] _ in
            try? AVAudioSession.sharedInstance().setActive(true)
            UIApplication.shared.isIdleTimerDisabled = true
            UIScreen.main.brightness = 0.85   // 돌아올 때마다 다시 85%
            web?.evaluateJavaScript("window.keepMedia && keepMedia()", completionHandler: nil)
        }
        return web
    }

    func makeCoordinator() -> Coordinator { Coordinator() }
    final class Coordinator { var token: NSObjectProtocol? }

    func updateUIView(_ web: WKWebView, context: Context) {}
}
