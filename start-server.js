const { spawn } = require('child_process');
const path = require('path');

console.log('🚀 Starting Carlsbad Manufacturing CRM...');
console.log('📁 Working directory:', process.cwd());

// Clean up any existing processes
process.on('SIGINT', () => {
  console.log('\n🛑 Shutting down server...');
  process.exit(0);
});

// Start the development server
const server = spawn('npm', ['run', 'dev'], {
  stdio: 'inherit',
  shell: true,
  cwd: process.cwd()
});

server.on('error', (error) => {
  console.error('❌ Failed to start server:', error);
  process.exit(1);
});

server.on('close', (code) => {
  console.log(`🔄 Server process exited with code ${code}`);
  if (code !== 0) {
    console.log('🔄 Restarting server in 3 seconds...');
    setTimeout(() => {
      console.log('🔄 Restarting...');
      process.exit(1);
    }, 3000);
  }
});
