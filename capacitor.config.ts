import type { CapacitorConfig } from '@capacitor/cli';
import process from 'process';

const url = process.env.CAP_SERVER_URL;

const config: CapacitorConfig = {
  appId: 'daniehai.app',
  appName: 'hAI.SharkGames_Cathedrale',
  webDir: 'dist',
  ...(url ? { server: { url, cleartext: url.startsWith('http://') } } : {})
};

export default config;