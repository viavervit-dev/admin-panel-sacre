#!/usr/bin/env node

/**
 * Script para descargar documentación OpenAPI completa sin truncar
 * Uso: node fetch-openapi.js [output-file]
 *
 * La URL de la documentación es la constante OPENAPI_URL (no se pasa como argumento).
 * Resultado: Crea openapi-docs.json en .opencode/skills/api-docs/
 */

import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import https from 'https';
import http from 'http';

// URL fija de la documentación del backend. Si el backend cambia de host,
// puerto o ruta del spec, ajustar este valor es el único cambio necesario.
const OPENAPI_URL = 'http://127.0.0.1:8080/openapi.json';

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
const outputFile = args[0] || null;

fetchOpenAPI(OPENAPI_URL, outputFile)
  .then((result) => {
    console.log(`\n📖 ${result.title} - ${result.endpoints} endpoints`);
    process.exit(0);
  })
  .catch((error) => {
    console.error(`\n❌ Error: ${error.message}`);
    console.error(`No se pudo obtener la documentación en ${OPENAPI_URL}.`);
    console.error('Verifica que el backend esté en ejecución; si la URL de la documentación cambió,');
    console.error('ajusta la constante OPENAPI_URL en la cabecera de este script y vuelve a intentarlo.');
    process.exit(1);
  });
