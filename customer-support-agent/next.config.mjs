/** @type {import('next').NextConfig} */
const nextConfig = {
  serverExternalPackages: ["@aws-sdk/client-bedrock-agent-runtime"],
};

export default nextConfig;
