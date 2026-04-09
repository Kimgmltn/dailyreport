import { PrismaClient, Role } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  const passwordHash = await bcrypt.hash('Test1234!', 10);

  // 최상위 관리자 먼저 생성
  const admin = await prisma.salesperson.upsert({
    where: { employeeId: 'A001' },
    update: {},
    create: {
      employeeId: 'A001',
      name: '관리자',
      email: 'admin@example.com',
      passwordHash,
      team: '-',
      rank: '관리자',
      role: Role.ADMIN,
    },
  });

  // 팀장 생성
  const manager1 = await prisma.salesperson.upsert({
    where: { employeeId: 'M001' },
    update: {},
    create: {
      employeeId: 'M001',
      name: '이팀장',
      email: 'manager1@example.com',
      passwordHash,
      team: '영업1팀',
      rank: '팀장',
      role: Role.MANAGER,
      managerId: admin.salespersonId,
    },
  });

  await prisma.salesperson.upsert({
    where: { employeeId: 'M002' },
    update: {},
    create: {
      employeeId: 'M002',
      name: '박팀장',
      email: 'manager2@example.com',
      passwordHash,
      team: '영업2팀',
      rank: '팀장',
      role: Role.MANAGER,
      managerId: admin.salespersonId,
    },
  });

  // 영업사원 생성
  await prisma.salesperson.upsert({
    where: { employeeId: 'S001' },
    update: {},
    create: {
      employeeId: 'S001',
      name: '홍길동',
      email: 'hong@example.com',
      passwordHash,
      team: '영업1팀',
      rank: '사원',
      role: Role.SALESPERSON,
      managerId: manager1.salespersonId,
    },
  });

  await prisma.salesperson.upsert({
    where: { employeeId: 'S002' },
    update: {},
    create: {
      employeeId: 'S002',
      name: '김철수',
      email: 'kim@example.com',
      passwordHash,
      team: '영업1팀',
      rank: '사원',
      role: Role.SALESPERSON,
      managerId: manager1.salespersonId,
    },
  });

  // 기초 고객 마스터 데이터
  await prisma.customer.upsert({
    where: { companyName: '삼성전자' },
    update: {},
    create: {
      companyName: '삼성전자',
      contactName: '박과장',
      phone: '010-1234-5678',
      address: '서울시 강남구',
      industry: 'IT',
    },
  });

  await prisma.customer.upsert({
    where: { companyName: 'LG전자' },
    update: {},
    create: {
      companyName: 'LG전자',
      contactName: '최대리',
      phone: '010-2345-6789',
      address: '서울시 서초구',
      industry: '전자',
    },
  });

  await prisma.customer.upsert({
    where: { companyName: '현대자동차' },
    update: {},
    create: {
      companyName: '현대자동차',
      contactName: '정차장',
      phone: '010-3456-7890',
      address: '서울시 서초구 헌릉로 12',
      industry: '자동차',
    },
  });

  await prisma.customer.upsert({
    where: { companyName: '삼성SDI' },
    update: {},
    create: {
      companyName: '삼성SDI',
      contactName: '이부장',
      phone: '010-4567-8901',
      address: '경기도 수원시',
      industry: '전자',
    },
  });

  console.log('Seed data inserted successfully.');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
