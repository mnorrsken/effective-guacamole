/**
 * Counter Example - Demonstrates basic reactive state management
 */

import { reactive, computed, effect } from '../src/index.js';

console.log('🚀 ReactiveFlow Counter Example\n');

// Create a reactive counter
const counter = reactive({ 
  count: 0,
  
  increment() {
    this.count++;
  },
  
  decrement() {
    this.count--;
  },
  
  reset() {
    this.count = 0;
  }
});

// Computed properties
const double = computed(() => counter.count * 2);
const isEven = computed(() => counter.count % 2 === 0);
const square = computed(() => counter.count * counter.count);

// Create an effect to log state changes
effect(() => {
  console.log(`📊 Count: ${counter.count}`);
  console.log(`   Double: ${double.value}`);
  console.log(`   Square: ${square.value}`);
  console.log(`   Is Even: ${isEven.value}`);
  console.log('');
});

// Simulate some interactions
console.log('Incrementing...');
counter.increment();

console.log('Incrementing again...');
counter.increment();

console.log('Incrementing once more...');
counter.increment();

console.log('Decrementing...');
counter.decrement();

console.log('Resetting...');
counter.reset();

console.log('✅ Counter example complete!');
