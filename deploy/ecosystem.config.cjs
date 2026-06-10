// pm2 process config for the MatemEasy API.
//
//   pm2 start deploy/ecosystem.config.cjs
//   pm2 restart matemeasy-api
//   pm2 logs matemeasy-api
//
// cwd is set to the server/ directory on purpose:
//   - dotenv loads server/.env
//   - express.static('uploads') resolves to server/uploads
//   - routes/docs.js resolves ../docs/openapi.json (repo-level docs/)
const path = require('node:path');

module.exports = {
  apps: [
    {
      name: 'matemeasy-api',
      cwd: path.join(__dirname, '..', 'server'),
      script: 'src/index.js',
      interpreter: 'node',
      instances: 1,
      exec_mode: 'fork',
      autorestart: true,
      max_memory_restart: '500M',
      env: {
        NODE_ENV: 'production',
      },
      // Everything else (PORT, MONGO_URI, JWT secrets, CLIENT_ORIGIN, SMTP…)
      // is read from server/.env by dotenv.
    },
  ],
};
