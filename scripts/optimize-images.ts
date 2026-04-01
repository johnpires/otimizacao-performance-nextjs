/**
 * Script de otimização de imagens estáticas.
 * Gera versões WebP e AVIF para todas as imagens em /public/images.
 *
 * Usage: npx ts-node scripts/optimize-images.ts
 */

import sharp from "sharp";
import { glob } from "glob";
import path from "path";
import fs from "fs/promises";

const MAX_WIDTH = 1920;
const JPEG_QUALITY = 85;
const WEBP_QUALITY = 85;
const AVIF_QUALITY = 65; // AVIF: qualidade menor = mesma percepção visual

async function getFileSizeKB(filePath: string): Promise<number> {
  const stats = await fs.stat(filePath);
  return Math.round(stats.size / 1024);
}

async function optimizeImages() {
  console.log("🖼️  Iniciando otimização de imagens...\n");

  const images = await glob("frontend/public/images/**/*.{jpg,jpeg,png}");

  if (images.length === 0) {
    console.log(
      "Nenhuma imagem encontrada em frontend/public/images/\n" +
        "Adicione imagens JPEG/PNG e execute novamente."
    );
    return;
  }

  let totalOriginal = 0;
  let totalOptimized = 0;

  for (const imagePath of images) {
    const ext = path.extname(imagePath).toLowerCase();
    const base = imagePath.replace(ext, "");
    const name = path.basename(imagePath);

    try {
      const metadata = await sharp(imagePath).metadata();
      const originalSize = await getFileSizeKB(imagePath);
      totalOriginal += originalSize;

      console.log(`\n📄 ${name} (${originalSize}KB, ${metadata.width}×${metadata.height})`);

      // 1. Redimensiona o original se for muito grande
      if (metadata.width && metadata.width > MAX_WIDTH) {
        await sharp(imagePath)
          .resize(MAX_WIDTH)
          .jpeg({ quality: JPEG_QUALITY, progressive: true })
          .toFile(imagePath);
        console.log(`   ✂️  Redimensionado para ${MAX_WIDTH}px de largura`);
      }

      // 2. Gera WebP
      const webpPath = `${base}.webp`;
      await sharp(imagePath).webp({ quality: WEBP_QUALITY }).toFile(webpPath);
      const webpSize = await getFileSizeKB(webpPath);
      console.log(`   🟢 WebP: ${webpSize}KB (-${Math.round((1 - webpSize / originalSize) * 100)}%)`);
      totalOptimized += webpSize;

      // 3. Gera AVIF
      const avifPath = `${base}.avif`;
      await sharp(imagePath).avif({ quality: AVIF_QUALITY }).toFile(avifPath);
      const avifSize = await getFileSizeKB(avifPath);
      console.log(`   🔵 AVIF: ${avifSize}KB (-${Math.round((1 - avifSize / originalSize) * 100)}%)`);

    } catch (error) {
      console.error(`   ❌ Erro ao processar ${name}:`, error);
    }
  }

  console.log("\n────────────────────────────────────");
  console.log(`✅ ${images.length} imagens processadas`);
  console.log(`📦 Original total:   ${totalOriginal}KB`);
  console.log(`🚀 WebP total:       ${totalOptimized}KB (-${Math.round((1 - totalOptimized / totalOriginal) * 100)}%)`);
  console.log("\nLembre-se: o next/image serve os formatos otimizados automaticamente!");
}

optimizeImages().catch(console.error);
