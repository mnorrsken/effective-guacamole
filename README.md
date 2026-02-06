# ReactiveFlow 🌊

A lightweight, modern reactive state management framework for JavaScript. Built with simplicity and performance in mind.

## ✨ Features

- **🔄 Reactive State**: Automatic dependency tracking with Proxy-based reactivity
- **⚡ Computed Properties**: Cached computed values that auto-update
- **🎯 Effects System**: Run side effects automatically when state changes  
- **👀 Watchers**: Observe specific values and react to changes
- **🪶 Lightweight**: Zero dependencies, minimal footprint
- **🚀 Fast**: Optimized reactivity system with smart caching
- **💡 Simple API**: Intuitive, easy-to-learn interface

## 📦 Installation

```bash
npm install reactiveflow
```

## 🚀 Quick Start

```javascript
import { reactive, computed, effect } from 'reactiveflow';

// Create reactive state
const state = reactive({ count: 0 });

// Create computed property
const double = computed(() => state.count * 2);

// Create effect that runs automatically
effect(() => {
  console.log(`Count: ${state.count}, Double: ${double.value}`);
});

// Update state - effect runs automatically!
state.count = 5; // Logs: "Count: 5, Double: 10"
```

## 📖 API Reference

### `reactive(target)`

Creates a reactive proxy of an object. Any property access is tracked, and property changes trigger effects.

```javascript
const state = reactive({
  user: { name: 'John', age: 30 },
  items: [1, 2, 3]
});

// Nested objects are automatically reactive
state.user.name = 'Jane'; // Triggers effects
state.items.push(4);      // Triggers effects
```

### `ref(value)`

Creates a reactive reference for primitive values. Access via `.value`.

```javascript
const count = ref(0);
const name = ref('John');

console.log(count.value); // 0
count.value = 5;          // Triggers effects
```

### `computed(getter)`

Creates a computed value that automatically updates when dependencies change. Computed values are cached.

```javascript
const state = reactive({ count: 5 });
const double = computed(() => state.count * 2);

console.log(double.value); // 10
state.count = 10;
console.log(double.value); // 20
```

### `effect(fn)`

Runs a function immediately and re-runs it whenever tracked reactive values change.

```javascript
const state = reactive({ count: 0 });

const stop = effect(() => {
  console.log(`Count is ${state.count}`);
});

state.count = 5; // Logs: "Count is 5"
stop();          // Stop the effect
state.count = 10; // No longer logs
```

### `watch(source, callback)`

Watches a reactive value and runs a callback when it changes. Receives both new and old values.

```javascript
const state = reactive({ count: 0 });

watch(
  () => state.count,
  (newValue, oldValue) => {
    console.log(`Changed from ${oldValue} to ${newValue}`);
  }
);

state.count = 5; // Logs: "Changed from 0 to 5"
```

## 💡 Examples

### Counter

```javascript
import { reactive, computed, effect } from 'reactiveflow';

const counter = reactive({ 
  count: 0,
  increment() { this.count++; },
  decrement() { this.count--; }
});

const isEven = computed(() => counter.count % 2 === 0);

effect(() => {
  console.log(`Count: ${counter.count} (${isEven.value ? 'even' : 'odd'})`);
});

counter.increment(); // Count: 1 (odd)
counter.increment(); // Count: 2 (even)
```

### Todo List

```javascript
import { reactive, computed } from 'reactiveflow';

const todos = reactive({
  items: [],
  filter: 'all',
  
  addTodo(text) {
    this.items.push({ id: Date.now(), text, done: false });
  },
  
  toggleTodo(id) {
    const todo = this.items.find(t => t.id === id);
    if (todo) todo.done = !todo.done;
  }
});

const filtered = computed(() => {
  switch (todos.filter) {
    case 'active': return todos.items.filter(t => !t.done);
    case 'done': return todos.items.filter(t => t.done);
    default: return todos.items;
  }
});

const stats = computed(() => ({
  total: todos.items.length,
  active: todos.items.filter(t => !t.done).length,
  done: todos.items.filter(t => t.done).length
}));
```

### Form Validation

```javascript
import { reactive, computed, watch } from 'reactiveflow';

const form = reactive({
  email: '',
  password: '',
  confirmPassword: ''
});

const validation = computed(() => {
  const emailValid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email);
  const passwordValid = form.password.length >= 8;
  const passwordsMatch = form.password === form.confirmPassword;
  
  return {
    emailValid,
    passwordValid,
    passwordsMatch,
    isValid: emailValid && passwordValid && passwordsMatch
  };
});

// Watch validation changes
watch(
  () => validation.value.isValid,
  (isValid) => {
    if (isValid) {
      console.log('Form is valid!');
    }
  }
);
```

## 🏃 Running Examples

The repository includes several example applications:

```bash
# Counter example
npm run example

# Todo list
node examples/todo.js

# Shopping cart
node examples/shopping-cart.js
```

## 🧪 Testing

```bash
npm test
```

## 🎯 Use Cases

ReactiveFlow is perfect for:

- ✅ State management in any JavaScript application
- ✅ Building reactive UI components
- ✅ Managing form state and validation
- ✅ Shopping carts and e-commerce features
- ✅ Real-time data synchronization
- ✅ Any scenario requiring reactive programming

## 🔍 How It Works

ReactiveFlow uses JavaScript Proxies to intercept property access and modifications. When you:

1. **Access** a property inside an effect/computed → ReactiveFlow tracks the dependency
2. **Modify** a property → ReactiveFlow triggers all effects that depend on it
3. **Access** a computed value → Returns cached value unless dependencies changed

This creates a clean, automatic reactivity system without manual subscriptions.

## 📊 Performance

- **Lazy evaluation**: Computed properties only recalculate when accessed
- **Smart caching**: Computed values cached until dependencies change
- **Efficient tracking**: Only tracks dependencies actually used
- **No unnecessary updates**: Effects only run when values actually change

## 🤝 Contributing

Contributions are welcome! Feel free to open issues or submit pull requests.

## 📄 License

MIT

## 🌟 Why ReactiveFlow?

- **Simple**: Easy to learn, intuitive API
- **Powerful**: Handles complex reactive scenarios
- **Modern**: Uses latest JavaScript features (Proxy, ES6+)
- **Lightweight**: No dependencies, small bundle size
- **Flexible**: Works with any JavaScript environment (Node.js, browsers)

---

Built with ❤️ for the JavaScript community