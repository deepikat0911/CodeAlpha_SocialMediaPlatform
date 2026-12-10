require('dotenv').config();
const app = require('./app');

const PORT = process.env.PORT || 5000;

// Start HTTP server when executed directly (local dev or traditional host)
if (require.main === module) {
  app.listen(PORT, () => {
    console.log(`ConnectSphere API server running on http://localhost:${PORT}`);
  });
}

// Export Express app for Vercel Serverless Functions
module.exports = app;
