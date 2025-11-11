const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function main() {
  console.log('🔍 Testing database connection...\n');
  
  try {
    // Create a test user
    const user = await prisma.user.create({
      data: {
        email: 'test@example.com',
        password: 'hashed_password_here',
        name: 'Test User'
      }
    });
    
    console.log('✅ User created successfully!');
    console.log('User:', user);
    
    // Create a workspace
    const workspace = await prisma.workspace.create({
      data: {
        name: 'My First Workspace',
        description: 'Testing workspace creation',
        members: {
          create: {
            userId: user.id,
            role: 'OWNER'
          }
        }
      }
    });
    
    console.log('\n✅ Workspace created successfully!');
    console.log('Workspace:', workspace);
    
    // Create a page
    const page = await prisma.page.create({
      data: {
        title: 'My First Page',
        workspaceId: workspace.id,
        authorId: user.id
      }
    });
    
    console.log('\n✅ Page created successfully!');
    console.log('Page:', page);
    
    // Clean up
    await prisma.page.delete({ where: { id: page.id } });
    await prisma.workspaceMember.deleteMany({ where: { workspaceId: workspace.id } });
    await prisma.workspace.delete({ where: { id: workspace.id } });
    await prisma.user.delete({ where: { id: user.id } });
    
    console.log('\n✅ Test data cleaned up!');
    console.log('\n🎉 All database operations working perfectly!');
    
  } catch (error) {
    console.error('❌ Error:', error.message);
  }
}

main()
  .catch(console.error)
  .finally(async () => {
    await prisma.$disconnect();
  });
