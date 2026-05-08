module.exports = {
  apps: [{
    name: 'financaszen',
    script: 'node_modules/.bin/next',
    args: 'start -p 3005',
    cwd: '/var/www/financaszen',
    env: {
      NODE_ENV: 'production',
      PORT: '3005',
      DATABASE_URL: 'postgresql://Chorst:Double%40%402026@127.0.0.1:5432/financaszen?schema=public',
      NEXTAUTH_URL: 'https://financaszen.com.br',
      NEXTAUTH_SECRET: 'f5SPbas+2lBHoCeaoQo/RgmkyN8KAyEkQQfnrTACtJM=',
      NEXT_PUBLIC_GOOGLE_MAPS_API_KEY: 'AIzaSyDCMHsY1qehPouxgEL_lH-JZPml5leBQ8E',
      NEXT_PUBLIC_GOOGLE_API_KEY: 'AIzaSyDCMHsY1qehPouxgEL_lH-JZPml5leBQ8E'
    }
  }]
};
