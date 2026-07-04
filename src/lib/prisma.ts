/* ── Prisma client singleton — graceful fallback when no DB ── */

type PrismaClientLike = {
  user: { findUnique: (args: any) => Promise<any> };
  post: {
    create: (args: any) => Promise<any>;
    findUnique: (args: any) => Promise<any>;
    update: (args: any) => Promise<any>;
  };
};

const noopClient: PrismaClientLike = {
  user: {
    findUnique: async () => null,
  },
  post: {
    create: async () => null,
    findUnique: async () => null,
    update: async () => null,
  },
};

function createPrisma(): PrismaClientLike {
  // Only import Prisma when DATABASE_URL is set
  if (!process.env.DATABASE_URL) {
    return noopClient;
  }

  try {
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    const { PrismaClient } = require("@prisma/client");
    const client = new (PrismaClient as any)();
    return client as unknown as PrismaClientLike;
  } catch {
    return noopClient;
  }
}

export const prisma = createPrisma();
export default prisma;