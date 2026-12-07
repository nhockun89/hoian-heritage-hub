module.exports = {
  apps: [
    {
      name: "hoian-api",
      cwd: "/srv/hoian/current/server",
      script: "server.cjs",
      interpreter: "node",
      node_args: [],
      env: {
        NODE_ENV: "production",
        HOST: "127.0.0.1",
        PORT: "3005",
      },
      max_memory_restart: "300M",
      out_file: "/srv/hoian/logs/api.out.log",
      error_file: "/srv/hoian/logs/api.err.log",
      time: true,
      autorestart: true,
      restart_delay: 2000,
    },
  ],
};