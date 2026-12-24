module.exports = {
  apps: [
    {
      name: "ggear-asset",
      script: "node_modules/next/dist/bin/next",
      args: "start -H 0.0.0.0 -p 3000",
      cwd: "D:\\GGEAR\\ggear-it\\ggear-asset-management",
      instances: 1,
      exec_mode: "fork",
      autorestart: true,
      watch: false,
      env: {
        NODE_ENV: "production",
      },
    },
  ],
};