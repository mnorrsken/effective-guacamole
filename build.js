/**
 * Simple build script to bundle the framework
 */

import { readFileSync, writeFileSync } from 'fs';
import { resolve } from 'path';

const inputFile = resolve('src/index.js');
const outputFile = resolve('dist/index.js');

console.log('🔨 Building ReactiveFlow...');

const content = readFileSync(inputFile, 'utf8');
writeFileSync(outputFile, content);

console.log('✅ Build complete!');
console.log(`   Input: ${inputFile}`);
console.log(`   Output: ${outputFile}`);
