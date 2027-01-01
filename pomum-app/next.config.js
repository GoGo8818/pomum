/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  async rewrites() {
    // Redigeringspanelet ligger i public/admin/index.html og åpnes på /admin
    return [
      { source: "/admin", destination: "/admin/index.html" },
      // Gratisbilder fra Pexels, hentet via pomum.no så besøkende ikke kobles direkte til Pexels
      {
        source: "/bilder/pexels/:id(\\d+)",
        destination: "https://images.pexels.com/photos/:id/pexels-photo-:id.jpeg?auto=compress&cs=tinysrgb&w=600&h=1500&fit=crop",
      },
    ];
  },
};

module.exports = nextConfig;
