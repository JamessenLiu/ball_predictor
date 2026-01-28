/** @type {import('next').NextConfig} */
const nextConfig = {
  env: {
    // Ensure API_KEY is available to the client if needed, 
    // though usually handled server-side or via secure proxy in production.
    // For this demo structure where services run on client:
    API_KEY: process.env.API_KEY,
  },
};

module.exports = nextConfig;