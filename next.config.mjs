/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  // GitHub Pages は静的ファイルしか配信できないので、ビルド結果を out/ に書き出す
  output: "export",
  images: { unoptimized: true },
};

export default nextConfig;
