import type { CapacitorConfig } from '@capacitor/cli'

const config: CapacitorConfig = {
  // Change this to your own reverse-domain id before the first App Store upload. It can't be changed later.
  appId: 'com.example.perfect7handball',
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
