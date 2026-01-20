import { PrismaClient } from '@prisma/client'
import { hash } from 'bcryptjs'

const prisma = new PrismaClient()

async function main() {
    console.log('🌱 Seeding database...')

    // Create admin user
    const adminPassword = await hash('admin123', 12)
    const admin = await prisma.user.upsert({
        where: { email: 'admin@trainqueue.local' },
        update: {},
        create: {
            username: 'admin',
            email: 'admin@trainqueue.local',
            password: adminPassword,
            role: 'ADMIN',
            condaVerified: true,
            onboardingCompleted: true
        }
    })
    console.log('✅ Created admin user:', admin.email)

    // Create demo student
    const studentPassword = await hash('student123', 12)
    const student = await prisma.user.upsert({
        where: { email: 'student@trainqueue.local' },
        update: {},
        create: {
            username: 'student',
            email: 'student@trainqueue.local',
            password: studentPassword,
            role: 'STUDENT',
            condaVerified: true,
            onboardingCompleted: true
        }
    })
    console.log('✅ Created student user:', student.email)

    // Create workstations
    const workstation1 = await prisma.workstation.upsert({
        where: { name: 'GPU-Station-01' },
        update: {},
        create: {
            name: 'GPU-Station-01',
            specs: {
                cpu: 'Intel Xeon E5-2690 v4',
                gpu: 'NVIDIA RTX 4090 24GB',
                ram: '128GB DDR4'
            },
            status: 'AVAILABLE',
            timeoutMinutes: 480, // 8 hours
            checkpointIntervalEpochs: 5
        }
    })
    console.log('✅ Created workstation:', workstation1.name)

    const workstation2 = await prisma.workstation.upsert({
        where: { name: 'GPU-Station-02' },
        update: {},
        create: {
            name: 'GPU-Station-02',
            specs: {
                cpu: 'AMD Ryzen 9 5950X',
                gpu: 'NVIDIA RTX 3090 24GB',
                ram: '64GB DDR4'
            },
            status: 'AVAILABLE',
            timeoutMinutes: 480,
            checkpointIntervalEpochs: 5
        }
    })
    console.log('✅ Created workstation:', workstation2.name)

    const workstation3 = await prisma.workstation.upsert({
        where: { name: 'GPU-Station-03' },
        update: {},
        create: {
            name: 'GPU-Station-03',
            specs: {
                cpu: 'Intel Core i9-13900K',
                gpu: 'NVIDIA RTX 4080 16GB',
                ram: '32GB DDR5'
            },
            status: 'AVAILABLE',
            timeoutMinutes: 240, // 4 hours
            checkpointIntervalEpochs: 3
        }
    })
    console.log('✅ Created workstation:', workstation3.name)

    console.log('🎉 Seeding completed!')
    console.log('\n📝 Test Credentials:')
    console.log('Admin: admin@trainqueue.local / admin123')
    console.log('Student: student@trainqueue.local / student123')
}

main()
    .catch((e) => {
        console.error('❌ Seeding failed:', e)
        process.exit(1)
    })
    .finally(async () => {
        await prisma.$disconnect()
    })
