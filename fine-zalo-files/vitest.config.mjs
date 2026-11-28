import { defineConfig } from 'vitest/config';
export default defineConfig({ test: { include: ['tools/fine-zalo-files/*.test.mjs', 'tools/fine-zalo-gateway/src/*.test.mjs'], environment: 'node' } });