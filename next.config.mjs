const pages = process.env.GITHUB_PAGES === 'true'

export default {
  devIndicators: false,
  poweredByHeader: false,
  experimental: { cpus: 3 },
  ...(pages && { output: 'export', basePath: '/forma-studio', trailingSlash: true })
}
