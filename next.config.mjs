import mdx from "@next/mdx";

const withMDX = mdx({
  extension: /\.mdx?$/,
  options: {},
});

/** @type {import('next').NextConfig} */
const nextConfig = {
  pageExtensions: ["ts", "tsx", "md", "mdx"],
  transpilePackages: ["next-mdx-remote"],
  // Pages are regenerated on the server while a post is scheduled (features.scheduledPosts),
  // so the MDX files have to ship with it.
  outputFileTracingIncludes: {
    "/**": ["./src/app/blog/posts/*.mdx", "./src/app/work/projects/*.mdx"],
  },
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "www.google.com",
        pathname: "**",
      },
    ],
  },
  // The build-time copies of features.smallImages. Their names follow the original's, so not forever
  async headers() {
    return [
      {
        source: "/small/:path*",
        headers: [{ key: "Cache-Control", value: "public, max-age=86400" }],
      },
    ];
  },
  sassOptions: {
    compiler: "modern",
    silenceDeprecations: ["legacy-js-api"],
  },
};

export default withMDX(nextConfig);
