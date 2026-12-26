import type { CapacitorConfig } from '@capacitor/cli'

const config: CapacitorConfig = {
  // The app's permanent id at Apple: handball.win read backwards. After the first upload it can never change.
  // The same id is in ios/App/App.xcodeproj/project.pbxproj, twice.
  appId: 'win.handball.perfect7',
  appName: 'Perfect 7',
  webDir: 'dist',
  backgroundColor: '#8FD3C1',
  ios: { contentInset: 'never', allowsLinkPreview: false },
  plugins: {
    // The game takes the launch screen away itself, in src/native.ts. The time is only a way out if it never gets that far.
    SplashScreen: { launchShowDuration: 8000 },
    // LIGHT means dark text on a light floor. It is there from the first moment, also on a phone in dark mode.
    StatusBar: { style: 'LIGHT' },
  },
}

export default config
