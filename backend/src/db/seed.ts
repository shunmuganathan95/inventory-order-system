import bcrypt from "bcrypt";
import { Pool } from "pg";
import { pool } from "./pool";

type CategorySeed = {
  name: string;
  description: string;
};

type ProductSeed = {
  category: string;
  sku: string;
  name: string;
  description: string;
  unitPrice: string;
  reorderLevel: number;
  quantityOnHand: number;
};

const users = [
  {
    email: "admin@inventory.local",
    password: "ChangeMe-Admin-123",
    fullName: "Amina Shah",
    role: "admin",
  },
  {
    email: "staff@inventory.local",
    password: "ChangeMe-Staff-123",
    fullName: "Ravi Menon",
    role: "staff",
  },
] as const;

const categories: CategorySeed[] = [
  { name: "Electronics", description: "Devices and accessories" },
  { name: "Office Supplies", description: "Everyday workplace materials" },
  { name: "Pantry", description: "Packaged food and beverages" },
];

const products: ProductSeed[] = [
  {
    category: "Electronics",
    sku: "SKU-EL-1001",
    name: "Wireless Mouse",
    description: "2.4 GHz wireless mouse with a USB receiver",
    unitPrice: "24.50",
    reorderLevel: 10,
    quantityOnHand: 40,
  },
  {
    category: "Electronics",
    sku: "SKU-EL-1002",
    name: "USB-C Cable",
    description: "1 meter USB-C charging cable",
    unitPrice: "8.00",
    reorderLevel: 20,
    quantityOnHand: 15,
  },
  {
    category: "Office Supplies",
    sku: "SKU-OF-2001",
    name: "A4 Paper Ream",
    description: "500-sheet ream of A4 printer paper",
    unitPrice: "6.75",
    reorderLevel: 25,
    quantityOnHand: 80,
  },
  {
    category: "Pantry",
    sku: "SKU-PA-3001",
    name: "Green Tea 100g",
    description: "Loose-leaf green tea",
    unitPrice: "4.25",
    reorderLevel: 12,
    quantityOnHand: 8,
  },
];

export async function runSeed(db: Pool): Promise<void> {
  const client = await db.connect();
  try {
    await client.query("BEGIN");

    let adminId = "";
    for (const user of users) {
      const passwordHash = await bcrypt.hash(user.password, 12);
      const result = await client.query<{ id: string }>(
        `INSERT INTO users (email, password_hash, full_name, role)
         VALUES ($1, $2, $3, $4)
         ON CONFLICT (email) DO UPDATE SET
           password_hash = EXCLUDED.password_hash,
           full_name = EXCLUDED.full_name,
           role = EXCLUDED.role
         RETURNING id`,
        [user.email, passwordHash, user.fullName, user.role],
      );
      if (user.role === "admin") {
        adminId = result.rows[0].id;
      }
    }

    const categoryIds = new Map<string, string>();
    for (const category of categories) {
      const result = await client.query<{ id: string }>(
        `INSERT INTO categories (name, description)
         VALUES ($1, $2)
         ON CONFLICT (name) DO UPDATE SET description = EXCLUDED.description
         RETURNING id`,
        [category.name, category.description],
      );
      categoryIds.set(category.name, result.rows[0].id);
    }

    for (const product of products) {
      const categoryId = categoryIds.get(product.category);
      if (!categoryId) {
        throw new Error(`Missing category ${product.category}`);
      }

      const saved = await client.query<{ id: string }>(
        `INSERT INTO products (
           category_id, sku, name, description, unit_price, reorder_level
         )
         VALUES ($1, $2, $3, $4, $5, $6)
         ON CONFLICT (sku) DO UPDATE SET
           category_id = EXCLUDED.category_id,
           name = EXCLUDED.name,
           description = EXCLUDED.description,
           unit_price = EXCLUDED.unit_price,
           reorder_level = EXCLUDED.reorder_level,
           is_active = TRUE
         RETURNING id`,
        [
          categoryId,
          product.sku,
          product.name,
          product.description,
          product.unitPrice,
          product.reorderLevel,
        ],
      );
      const productId = saved.rows[0].id;

      const inventory = await client.query(
        `INSERT INTO inventory (product_id, quantity_on_hand)
         VALUES ($1, $2)
         ON CONFLICT (product_id) DO NOTHING
         RETURNING product_id`,
        [productId, product.quantityOnHand],
      );

      if (inventory.rowCount !== 0) {
        await client.query(
          `INSERT INTO stock_movements (
             product_id, movement_type, quantity, quantity_before, quantity_after, reason, created_by
           )
           VALUES ($1, 'addition', $2, 0, $2, 'Opening balance', $3)`,
          [productId, product.quantityOnHand, adminId],
        );
      }
    }

    await client.query("COMMIT");
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }
}

async function main(): Promise<void> {
  try {
    await runSeed(pool);
    console.log("Seed data is ready");
  } finally {
    await pool.end();
  }
}

if (require.main === module) {
  main().catch((error: unknown) => {
    console.error(error);
    process.exit(1);
  });
}
