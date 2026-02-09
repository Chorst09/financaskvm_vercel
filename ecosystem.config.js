module.exports = {
  apps: [{
    name: 'financaskvm',
    script: 'npm',
    args: 'start',
    cwd: '/root/financaskvm',
    env: {
      NODE_ENV: 'production',
      DATABASE_URL: 'postgresql://postgres:00Wab7mYk062ICGz0GFVKRD5D0sBj6vHiN41HGq5z6ONlEnlLVbI47lTpAwZKVt7@127.0.0.1:5432/postgres',
      NEXTAUTH_SECRET: 'K8n2mP9qR5tW8yE3uI7oA1sD6fG9hJ2kL5nQ8rT1vY4z',
      // Usar o IP direto porque o acesso atual esta sendo feito via http://72.60.195.200:3000
      // e o cookie/sessoes do NextAuth dependem do host.
      NEXTAUTH_URL: 'http://72.60.195.200:3000',
      GOOGLE_CLIENT_ID: '207042846897-fjn2at00nh2kduv7d4dm83elmevu9qor.apps.googleusercontent.com',
      GOOGLE_CLIENT_SECRET: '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',
      NEXT_PUBLIC_GOOGLE_MAPS_API_KEY: 'AIzaSyDCMHsY1qehPouxgEL_lH-JZPml5leBQ8E',
      NEXT_PUBLIC_GOOGLE_API_KEY: 'AIzaSyDCMHsY1qehPouxgEL_lH-JZPml5leBQ8E',
      RESEND_API_KEY: 're_8ugSc1yA_AYHdu6M8RbmVH7Lwo4eBCzRR',
      MERCADOPAGO_ACCESS_TOKEN: 'TEST-295373260675697-121217-6e2dd435f6708fc53d0de81b5627652a-606002420',
      MERCADOPAGO_PUBLIC_KEY: 'TEST-ea423066-0567-48a7-800c-f1a39833ce5e',
      NEXT_PUBLIC_MERCADOPAGO_PUBLIC_KEY: 'TEST-ea423066-0567-48a7-800c-f1a39833ce5e',
      MERCADOPAGO_WEBHOOK_SECRET: '7f849639b88ad93f64d497913132b4dd58112fbc1d942821c701be74a25b8774'
    }
  }]
};
