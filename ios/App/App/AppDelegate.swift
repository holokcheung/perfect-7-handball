import AVFAudio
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

/// Capacitor's web view, without what gives a web page away: holding a finger on a word selects nothing, and sounds behave.
class GameViewController: CAPBridgeViewController {
    override func webViewConfiguration(for instanceConfiguration: InstanceConfiguration) -> WKWebViewConfiguration {
        let configuration = super.webViewConfiguration(for: instanceConfiguration)
        configuration.preferences.isTextInteractionEnabled = false
        return configuration
    }

    /// The sounds follow the silent switch, and the music somebody is listening to goes on. The page says the same for itself
    /// (src/ui/sound.ts), this is for whatever the web view leaves to the app. Nothing is switched on here.
    override func capacitorDidLoad() {
        try? AVAudioSession.sharedInstance().setCategory(.ambient)
    }
}
