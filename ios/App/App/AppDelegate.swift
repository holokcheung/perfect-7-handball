import UIKit
import WebKit
import Capacitor

@main
class AppDelegate: UIResponder, UIApplicationDelegate {}

/// Apps built with the iOS 27 SDK only start if they use scenes, and Capacitor 7's template doesn't.
/// Info.plist names this class and the storyboard with the game in it. UIKit then fills in the window.
class SceneDelegate: UIResponder, UIWindowSceneDelegate {
    var window: UIWindow?
}

/// Capacitor's web view, without what gives a web page away: holding a finger on a word selects nothing.
class GameViewController: CAPBridgeViewController {
    override func webViewConfiguration(for instanceConfiguration: InstanceConfiguration) -> WKWebViewConfiguration {
        let configuration = super.webViewConfiguration(for: instanceConfiguration)
        configuration.preferences.isTextInteractionEnabled = false
        return configuration
    }
}
