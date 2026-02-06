import { describe, it } from 'node:test';
import assert from 'node:assert';
import { reactive, ref, computed, effect, watch } from '../src/index.js';

describe('ReactiveFlow Framework', () => {
  
  describe('reactive()', () => {
    it('should make an object reactive', () => {
      const state = reactive({ count: 0 });
      let dummy;
      
      effect(() => {
        dummy = state.count;
      });
      
      assert.strictEqual(dummy, 0);
      state.count = 5;
      assert.strictEqual(dummy, 5);
    });
    
    it('should handle nested objects', () => {
      const state = reactive({ 
        user: { name: 'John', age: 30 }
      });
      let dummy;
      
      effect(() => {
        dummy = state.user.age;
      });
      
      assert.strictEqual(dummy, 30);
      state.user.age = 31;
      assert.strictEqual(dummy, 31);
    });
    
    it('should only trigger when value actually changes', () => {
      const state = reactive({ count: 0 });
      let callCount = 0;
      
      effect(() => {
        state.count;
        callCount++;
      });
      
      assert.strictEqual(callCount, 1);
      state.count = 0; // Same value
      assert.strictEqual(callCount, 1); // Should not trigger again
      state.count = 1;
      assert.strictEqual(callCount, 2);
    });
    
    it('should throw error for non-objects', () => {
      assert.throws(() => reactive(42), /requires an object/);
      assert.throws(() => reactive('string'), /requires an object/);
      assert.throws(() => reactive(null), /requires an object/);
    });
  });
  
  describe('ref()', () => {
    it('should create a reactive reference', () => {
      const count = ref(0);
      let dummy;
      
      effect(() => {
        dummy = count.value;
      });
      
      assert.strictEqual(dummy, 0);
      count.value = 5;
      assert.strictEqual(dummy, 5);
    });
    
    it('should work with primitive values', () => {
      const str = ref('hello');
      const num = ref(42);
      const bool = ref(true);
      
      assert.strictEqual(str.value, 'hello');
      assert.strictEqual(num.value, 42);
      assert.strictEqual(bool.value, true);
    });
  });
  
  describe('computed()', () => {
    it('should compute values based on reactive dependencies', () => {
      const state = reactive({ count: 0 });
      const double = computed(() => state.count * 2);
      
      assert.strictEqual(double.value, 0);
      state.count = 5;
      assert.strictEqual(double.value, 10);
    });
    
    it('should cache computed values', () => {
      let callCount = 0;
      const state = reactive({ count: 0 });
      const double = computed(() => {
        callCount++;
        return state.count * 2;
      });
      
      assert.strictEqual(callCount, 0); // Not called yet
      assert.strictEqual(double.value, 0);
      assert.strictEqual(callCount, 1);
      assert.strictEqual(double.value, 0); // Cached
      assert.strictEqual(callCount, 1); // Still only called once
      
      state.count = 5;
      assert.strictEqual(double.value, 10);
      assert.strictEqual(callCount, 2);
    });
    
    it('should handle complex computations', () => {
      const state = reactive({ 
        firstName: 'John',
        lastName: 'Doe'
      });
      
      const fullName = computed(() => 
        `${state.firstName} ${state.lastName}`
      );
      
      assert.strictEqual(fullName.value, 'John Doe');
      state.firstName = 'Jane';
      assert.strictEqual(fullName.value, 'Jane Doe');
    });
  });
  
  describe('effect()', () => {
    it('should run immediately', () => {
      let dummy;
      effect(() => {
        dummy = 'ran';
      });
      assert.strictEqual(dummy, 'ran');
    });
    
    it('should track multiple dependencies', () => {
      const state = reactive({ a: 1, b: 2 });
      let dummy;
      
      effect(() => {
        dummy = state.a + state.b;
      });
      
      assert.strictEqual(dummy, 3);
      state.a = 5;
      assert.strictEqual(dummy, 7);
      state.b = 10;
      assert.strictEqual(dummy, 15);
    });
    
    it('should return a stop function', () => {
      const state = reactive({ count: 0 });
      let dummy;
      
      const stop = effect(() => {
        dummy = state.count;
      });
      
      assert.strictEqual(dummy, 0);
      state.count = 5;
      assert.strictEqual(dummy, 5);
      
      stop();
      state.count = 10;
      assert.strictEqual(dummy, 5); // Should not update after stop
    });
  });
  
  describe('watch()', () => {
    it('should watch a getter function', () => {
      const state = reactive({ count: 0 });
      let newVal, oldVal;
      
      watch(
        () => state.count,
        (nv, ov) => {
          newVal = nv;
          oldVal = ov;
        }
      );
      
      state.count = 5;
      assert.strictEqual(newVal, 5);
      assert.strictEqual(oldVal, 0);
    });
    
    it('should watch a ref', () => {
      const count = ref(0);
      let newVal, oldVal;
      
      watch(
        count,
        (nv, ov) => {
          newVal = nv;
          oldVal = ov;
        }
      );
      
      count.value = 5;
      assert.strictEqual(newVal, 5);
      assert.strictEqual(oldVal, 0);
    });
    
    it('should return a stop function', () => {
      const state = reactive({ count: 0 });
      let callCount = 0;
      
      const stop = watch(
        () => state.count,
        () => callCount++
      );
      
      state.count = 5;
      assert.strictEqual(callCount, 1);
      
      stop();
      state.count = 10;
      assert.strictEqual(callCount, 1); // Should not trigger after stop
    });
  });
  
  describe('Integration', () => {
    it('should handle complex reactive scenarios', () => {
      const state = reactive({
        items: [1, 2, 3],
        filter: 'all'
      });
      
      const filteredItems = computed(() => {
        if (state.filter === 'even') {
          return state.items.filter(n => n % 2 === 0);
        }
        return state.items;
      });
      
      assert.deepStrictEqual(filteredItems.value, [1, 2, 3]);
      
      state.filter = 'even';
      assert.deepStrictEqual(filteredItems.value, [2]);
      
      state.items.push(4);
      assert.deepStrictEqual(filteredItems.value, [2, 4]);
    });
    
    it('should work with real-world counter example', () => {
      const counter = reactive({ 
        count: 0,
        increment() {
          this.count++;
        },
        decrement() {
          this.count--;
        }
      });
      
      const isEven = computed(() => counter.count % 2 === 0);
      const double = computed(() => counter.count * 2);
      
      let logMessages = [];
      effect(() => {
        logMessages.push(`Count: ${counter.count}, Double: ${double.value}, Even: ${isEven.value}`);
      });
      
      assert.strictEqual(logMessages.length, 1);
      assert.strictEqual(logMessages[0], 'Count: 0, Double: 0, Even: true');
      
      counter.increment();
      assert.strictEqual(logMessages.length, 2);
      assert.strictEqual(logMessages[1], 'Count: 1, Double: 2, Even: false');
      
      counter.increment();
      assert.strictEqual(logMessages.length, 3);
      assert.strictEqual(logMessages[2], 'Count: 2, Double: 4, Even: true');
    });
  });
});
