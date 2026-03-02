import { defineConfig } from "prisma/config";

// In CI/dev without a DB, provide a dummy URL so `prisma generate` works.
const url =
    process.env.DATABASE_URL ??
    "postgresql://postgres:postgres@localhost:5432/clipforge";

export default defineConfig({
    schema: "prisma/schema.prisma",
    datasource: {
        url,
    },
});
