import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'com.yeouido.politicianidle',
  appName: '정치인 키우기',
  webDir: 'dist',
  backgroundColor: '#0b0e17',
  server: {
    androidScheme: 'https',
    cleartext: false,
  },
  android: {
    allowMixedContent: false,
    backgroundColor: '#0b0e17',
  },
};

export default config;
