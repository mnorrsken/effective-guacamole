/**
 * Shopping Cart Example - Demonstrates computed properties and watchers
 */

import { reactive, computed, watch, effect } from '../src/index.js';

console.log('🛒 ReactiveFlow Shopping Cart Example\n');

// Create a reactive shopping cart
const cart = reactive({
  items: [],
  discount: 0, // percentage
  taxRate: 0.08, // 8% tax
  
  addItem(name, price, quantity = 1) {
    const existing = this.items.find(item => item.name === name);
    if (existing) {
      existing.quantity += quantity;
    } else {
      this.items.push({ name, price, quantity });
    }
  },
  
  removeItem(name) {
    const index = this.items.findIndex(item => item.name === name);
    if (index !== -1) {
      this.items.splice(index, 1);
    }
  },
  
  updateQuantity(name, quantity) {
    const item = this.items.find(item => item.name === name);
    if (item) {
      item.quantity = quantity;
    }
  },
  
  applyDiscount(percentage) {
    this.discount = Math.min(100, Math.max(0, percentage));
  }
});

// Computed properties for cart calculations
const subtotal = computed(() => 
  cart.items.reduce((sum, item) => sum + (item.price * item.quantity), 0)
);

const discountAmount = computed(() => 
  subtotal.value * (cart.discount / 100)
);

const afterDiscount = computed(() => 
  subtotal.value - discountAmount.value
);

const taxAmount = computed(() => 
  afterDiscount.value * cart.taxRate
);

const total = computed(() => 
  afterDiscount.value + taxAmount.value
);

const itemCount = computed(() => 
  cart.items.reduce((sum, item) => sum + item.quantity, 0)
);

// Effect to display cart summary
effect(() => {
  console.log('\n🛒 Shopping Cart:');
  if (cart.items.length === 0) {
    console.log('  (empty)');
  } else {
    cart.items.forEach(item => {
      const itemTotal = item.price * item.quantity;
      console.log(`  ${item.quantity}x ${item.name} @ $${item.price.toFixed(2)} = $${itemTotal.toFixed(2)}`);
    });
  }
  console.log(`\n💰 Summary:`);
  console.log(`  Items: ${itemCount.value}`);
  console.log(`  Subtotal: $${subtotal.value.toFixed(2)}`);
  if (cart.discount > 0) {
    console.log(`  Discount (${cart.discount}%): -$${discountAmount.value.toFixed(2)}`);
  }
  console.log(`  Tax (${(cart.taxRate * 100).toFixed(0)}%): $${taxAmount.value.toFixed(2)}`);
  console.log(`  Total: $${total.value.toFixed(2)}`);
});

// Watch for free shipping eligibility
watch(
  () => subtotal.value,
  (newVal) => {
    if (newVal >= 50 && newVal < 100) {
      console.log('\n📦 Almost there! Add $' + (100 - newVal).toFixed(2) + ' more for free shipping!');
    } else if (newVal >= 100) {
      console.log('\n🎉 You qualify for FREE SHIPPING!');
    }
  }
);

// Simulate shopping
console.log('\n--- Adding items to cart ---');
cart.addItem('Laptop', 999.99, 1);
cart.addItem('Mouse', 29.99, 2);
cart.addItem('Keyboard', 79.99, 1);

console.log('\n--- Applying 10% discount ---');
cart.applyDiscount(10);

console.log('\n--- Adding more items ---');
cart.addItem('USB Cable', 9.99, 3);
cart.addItem('Mouse', 29.99, 1); // Add another mouse

console.log('\n--- Updating keyboard quantity ---');
cart.updateQuantity('Keyboard', 2);

console.log('\n--- Removing USB Cable ---');
cart.removeItem('USB Cable');

console.log('\n✅ Shopping cart example complete!');
