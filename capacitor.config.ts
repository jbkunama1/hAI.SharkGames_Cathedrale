import type { CapacitorConfig } from '@capacitor/cli';

const url = process.env.CAP_SERVER_URL;

const config: CapacitorConfig = {
  appId: 'de.realteacher.cathedral',
  appName: 'Cathedral',
  webDir: 'dist',
  ...(url ? { server: { url, cleartext: url.startsWith('http://') } } : {})
};

export default config;
