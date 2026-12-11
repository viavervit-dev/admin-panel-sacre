#!/usr/bin/env node

/**
 * Script para descargar documentación OpenAPI completa sin truncar
 * Uso: node fetch-openapi.js <url> [output-file]
 * 
 * Ejemplo: node fetch-openapi.js http://127.0.0.1:8080/openapi.json
 * Resultado: Crea openapi-docs.json en .opencode/skills/api-docs/
 */

import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import https from 'https';
import http from 'http';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function fetchOpenAPI(url, outputFile = null) {
  // Directorio de la skill (un nivel arriba de assets)
  const skillDir = path.join(__dirname, '..');
  
  // Ruta de salida por defecto
  const outputPath = outputFile 
    ? path.resolve(outputFile)
    : path.join(skillDir, 'openapi-docs.json');
  
  return new Promise((resolve, reject) => {
    const protocol = url.startsWith('https') ? https : http;
    
    console.log(`📥 Descargando documentación desde: ${url}`);
    
    protocol.get(url, (res) => {
      if (res.statusCode !== 200) {
        reject(new Error(`HTTP ${res.statusCode}: ${res.statusMessage}`));
        return;
      }

      let data = '';
      
      res.on('data', (chunk) => {
        data += chunk;
      });
      
      res.on('end', () => {
        try {
          // Validar que sea JSON válido
          const parsed = JSON.parse(data);
          
          // Guardar archivo formateado
          fs.writeFileSync(outputPath, JSON.stringify(parsed, null, 2), 'utf-8');
          
          const sizeInKB = (data.length / 1024).toFixed(2);
          const endpointsCount = Object.keys(parsed.paths || {}).length;
          
          console.log(`✅ Documentación guardada en: ${outputPath}`);
          console.log(`📊 Tamaño: ${sizeInKB} KB`);
          console.log(`🔗 Endpoints disponibles: ${endpointsCount}`);
          
          resolve({
            path: outputPath,
            size: data.length,
            endpoints: endpointsCount,
            title: parsed.info?.title || 'API Documentation'
          });
        } catch (error) {
          reject(new Error(`Error al parsear JSON: ${error.message}`));
        }
      });
    }).on('error', (error) => {
      reject(new Error(`Error de conexión: ${error.message}`));
    });
  });
}

// Ejecutar
const args = process.argv.slice(2);

if (args.length === 0) {
  console.error('❌ Error: URL requerida');
  console.error('Uso: node fetch-openapi.js <url> [output-file]');
  console.error('Ejemplo: node fetch-openapi.js http://127.0.0.1:8080/openapi.json');
  process.exit(1);
}

const url = args[0];
const outputFile = args[1] || null;

fetchOpenAPI(url, outputFile)
  .then((result) => {
    console.log(`\n📖 ${result.title} - ${result.endpoints} endpoints`);
    process.exit(0);
  })
  .catch((error) => {
    console.error(`\n❌ Error: ${error.message}`);
    process.exit(1);
  });
