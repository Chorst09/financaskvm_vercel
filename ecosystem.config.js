require('dotenv').config({ path: '/var/www/financaszen/.env' });

module.exports = {
  apps: [{
    name: 'financaszen',
    script: 'node_modules/.bin/next',
    args: 'start -p 3005',
    cwd: '/var/www/financaszen',
    env: {
      NODE_ENV: 'production',
      PORT: '3005',
      DATABASE_URL: process.env.DATABASE_URL,
      NEXTAUTH_URL: process.env.NEXTAUTH_URL || 'https://financaszen.com.br',
      NEXTAUTH_SECRET: process.env.NEXTAUTH_SECRET,
      NEXT_PUBLIC_GOOGLE_MAPS_API_KEY: process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY,
      NEXT_PUBLIC_GOOGLE_API_KEY: process.env.NEXT_PUBLIC_GOOGLE_API_KEY
    }
  }]
};
