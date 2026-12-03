/** @type {import('next-sitemap').IConfig} */
module.exports = {
    siteUrl: process.env.SITE_URL || 'https://personaz.vercel.app',
    generateRobotsTxt: true,
    exclude: ['/auth/*'],
  };
  