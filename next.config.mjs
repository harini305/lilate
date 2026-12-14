/** @type {import('next').NextConfig} */
const nextConfig = {
  images: { unoptimized: true },
  poweredByHeader: false,
  // Static assets keep their filenames, so let browsers and the CDN cache them for a long time.
  // When an asset changes, give it a new filename.
  async headers() {
    const long = [{ key: 'Cache-Control', value: 'public, max-age=31536000, immutable' }];
    return ['/img/:path*', '/video/:path*', '/fonts/:path*', '/brand/:path*'].map((source) => ({ source, headers: long }));
  },
  async redirects() {
    const to = (source, destination) => ({ source, destination, permanent: true });
    return [
      to('/about', '/#story'),
      to('/lilates-academy', '/#story'),
      to('/classes', '/#classes'),
      to('/pricing', '/#classes'),
      to('/our-studios', '/#studios'),
      to('/studio/:slug', '/#studios'),
      to('/schedule', '/#book'),
      to('/schedule/:slug', '/#book'),
      to('/contact', '/#book'),
      to('/privacy-policy', '/policies'),
      to('/blog', '/'),
      to('/:y(\\d{4})/:m(\\d{2})/:d(\\d{2})/:slug', '/'),
    ];
  },
};
export default nextConfig;
