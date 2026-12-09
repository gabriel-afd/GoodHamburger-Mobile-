import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'com.goodhamburger.mobile',
  appName: 'Good Hamburger',
  webDir: 'www',
  server: {
    // O app roda em http://localhost dentro do celular, então pode chamar a API
    // em http://<IP-do-PC>:5247 sem bloqueio de "mixed content".
    androidScheme: 'http',
  },
  android: {
    allowMixedContent: true,
  },
};

export default config;
