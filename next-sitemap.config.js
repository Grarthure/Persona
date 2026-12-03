/** @type {import('next-sitemap').IConfig} */
module.exports = {
  siteUrl: 'https://vercel.app',
  generateRobotsTxt: true,
  exclude: ['/admin/*'], // Add any private routes here
}
