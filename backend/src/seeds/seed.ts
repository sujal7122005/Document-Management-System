import { pathToFileURL } from 'node:url';
import bcrypt from 'bcrypt';
import { connectDatabase, disconnectDatabase } from '../config/db.js';
import { env } from '../config/env.js';
import { logger } from '../config/logger.js';
import { CategoryModel } from '../models/category.model.js';
import { UserModel } from '../models/user.model.js';

export const DEFAULT_CATEGORIES = [
  { name: 'Contracts', color: '#5B5BD6', description: 'Client and vendor agreements', isSystem: false },
  { name: 'Invoices', color: '#0E8F7B', description: 'Billing statements and receipts', isSystem: false },
  { name: 'Reports', color: '#C2410C', description: 'Financial and operational reports', isSystem: false },
  { name: 'HR', color: '#A23B8E', description: 'Policies, onboarding, and staff records', isSystem: false },
  { name: 'Other', color: '#667085', description: 'General uncategorized documents', isSystem: true },
] as const;

export async function runSeed(): Promise<void> {
  const adminEmail = env.SEED_ADMIN_EMAIL.toLowerCase();
  let admin = await UserModel.findOne({ email: adminEmail });

  if (!admin) {
    const passwordHash = await bcrypt.hash(env.SEED_ADMIN_PASSWORD, env.BCRYPT_ROUNDS);
    admin = await UserModel.create({
      name: 'Workspace Admin',
      email: adminEmail,
      passwordHash,
      role: 'admin',
    });
    logger.info({ email: adminEmail }, 'Seeded admin user');
  }

  const demoEmail = 'user@example.com';
  const existingDemo = await UserModel.findOne({ email: demoEmail });
  if (!existingDemo) {
    const demoHash = await bcrypt.hash('UserDemo#12345', env.BCRYPT_ROUNDS);
    await UserModel.create({
      name: 'Demo Member',
      email: demoEmail,
      passwordHash: demoHash,
      role: 'user',
    });
    logger.info({ email: demoEmail }, 'Seeded demo user');
  }

  for (const cat of DEFAULT_CATEGORIES) {
    await CategoryModel.findOneAndUpdate(
      { nameLower: cat.name.toLowerCase() },
      {
        $setOnInsert: {
          name: cat.name,
          nameLower: cat.name.toLowerCase(),
          description: cat.description,
          color: cat.color,
          isSystem: cat.isSystem,
          createdBy: admin._id,
        },
      },
      { upsert: true, new: true, setDefaultsOnInsert: true },
    );
  }
}

const isEntrypoint =
  typeof process.argv[1] === 'string' &&
  import.meta.url === pathToFileURL(process.argv[1]).href;

if (isEntrypoint) {
  connectDatabase()
    .then(() => runSeed())
    .then(async () => {
      logger.info('Seed completed successfully');
      await disconnectDatabase();
      process.exit(0);
    })
    .catch(async (err) => {
      logger.error({ err }, 'Seed failed');
      await disconnectDatabase().catch(() => undefined);
      process.exit(1);
    });
}
