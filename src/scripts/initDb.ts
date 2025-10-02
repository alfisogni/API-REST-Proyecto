import pool from '../config/database';
import logger from '../config/logger';
import fs from 'fs';
import path from 'path';

async function initDatabase() {
  try {
  logger.info('Iniciando configuración de base de datos...');

    // Leer y ejecutar el archivo de esquema
    const schemaPath = path.join(__dirname, '../../sql/01-schema.sql');
    const schema = fs.readFileSync(schemaPath, 'utf8');

    await pool.query(schema);
  logger.info('Esquema de base de datos creado exitosamente');

    // Leer y ejecutar el archivo de seeds
    const seedsPath = path.join(__dirname, '../../sql/02-seeds.sql');
    const seeds = fs.readFileSync(seedsPath, 'utf8');

    await pool.query(seeds);
  logger.info('Datos iniciales insertados exitosamente');

  logger.info('Base de datos inicializada correctamente');
  } catch (error) {
  logger.error('Error al inicializar la base de datos:', error);
    throw error;
  } finally {
    await pool.end();
  }
}

// Ejecutar si es llamado directamente
if (require.main === module) {
  initDatabase()
    .then(() => {
      logger.info('Script de inicialización completado');
      process.exit(0);
    })
    .catch((error) => {
      logger.error('Error en script de inicialización:', error);
      process.exit(1);
    });
}

export default initDatabase;