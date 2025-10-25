#!/usr/bin/env node

const fs = require('fs');
const path = require('path');

console.log('🚀 Setting up Limitless Healthcare Portal...\n');

// Create .env.local if it doesn't exist
const envPath = path.join(process.cwd(), '.env.local');
if (!fs.existsSync(envPath)) {
  const envContent = `# Convex deployment URL - replace with your actual deployment URL
NEXT_PUBLIC_CONVEX_URL=your-convex-deployment-url-here
`;
  fs.writeFileSync(envPath, envContent);
  console.log('✅ Created .env.local file');
} else {
  console.log('⚠️  .env.local already exists - please update with your Convex URL');
}

console.log('\n📋 Next steps:');
console.log('1. Set up Convex account at https://convex.dev');
console.log('2. Create a new project and copy the deployment URL');
console.log('3. Update .env.local with your Convex URL');
console.log('4. Run: npx convex dev');
console.log('5. Run: npx convex run questionnaires:seedQuestions');
console.log('6. Run: npm run dev');
console.log('\n🎉 Setup complete!');
