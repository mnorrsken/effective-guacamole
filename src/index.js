/**
 * ReactiveFlow - A lightweight reactive state management framework
 * 
 * Features:
 * - Reactive state with automatic dependency tracking
 * - Computed properties that auto-update
 * - Effects system for side effects
 * - Simple and intuitive API
 */

// Global tracking context
let activeEffect = null;
const targetMap = new WeakMap();
const effectStack = [];

// Store dependencies for each effect
const effectDeps = new WeakMap();

// Scheduler for batching updates
let isFlushing = false;
const computedQueue = new Set();
const effectQueue = new Set();

/**
 * Creates a reactive state object
 * @param {Object} target - The object to make reactive
 * @returns {Proxy} - A reactive proxy of the target object
 */
export function reactive(target) {
  if (typeof target !== 'object' || target === null) {
    throw new Error('reactive() requires an object');
  }

  const handler = {
    get(obj, key) {
      // Special handling for array methods
      if (Array.isArray(obj) && ['push', 'pop', 'shift', 'unshift', 'splice', 'sort', 'reverse'].includes(key)) {
        return function(...args) {
          const result = Array.prototype[key].apply(obj, args);
          trigger(obj, 'length');
          trigger(obj, key);
          return result;
        };
      }
      
      track(obj, key);
      const value = obj[key];
      
      // If the value is an object, make it reactive too
      if (typeof value === 'object' && value !== null) {
        return reactive(value);
      }
      
      return value;
    },
    
    set(obj, key, value) {
      const oldValue = obj[key];
      
      // Only trigger if value actually changed
      if (oldValue !== value) {
        obj[key] = value;
        trigger(obj, key);
      }
      
      return true;
    }
  };

  return new Proxy(target, handler);
}

/**
 * Creates a reference to a primitive value
 * @param {*} value - The initial value
 * @returns {Object} - An object with a .value property
 */
export function ref(value) {
  return reactive({ value });
}

/**
 * Track dependencies for reactive properties
 * @param {Object} target - The target object
 * @param {string} key - The property key
 */
function track(target, key) {
  if (!activeEffect) return;
  
  let depsMap = targetMap.get(target);
  if (!depsMap) {
    targetMap.set(target, (depsMap = new Map()));
  }
  
  let dep = depsMap.get(key);
  if (!dep) {
    depsMap.set(key, (dep = new Set()));
  }
  
  dep.add(activeEffect);
  
  // Track this dependency for cleanup
  let deps = effectDeps.get(activeEffect);
  if (!deps) {
    effectDeps.set(activeEffect, (deps = []));
  }
  deps.push({ target, key });
}

/**
 * Trigger all effects that depend on a property
 * @param {Object} target - The target object
 * @param {string} key - The property key
 */
function trigger(target, key) {
  const depsMap = targetMap.get(target);
  if (!depsMap) return;
  
  const dep = depsMap.get(key);
  if (!dep) return;
  
  // Create a copy to avoid infinite loops if effects modify state
  // Use a Set to ensure each effect runs only once
  const effectsToRun = new Set();
  dep.forEach(effect => {
    // Don't re-trigger the current effect
    if (effect !== activeEffect) {
      effectsToRun.add(effect);
    }
  });
  
  // Queue effects for batched execution
  // Separate computed effects from regular effects
  effectsToRun.forEach(effect => {
    if (effect.isComputed) {
      computedQueue.add(effect);
    } else {
      effectQueue.add(effect);
    }
  });
  
  // Flush the queue if not already flushing
  if (!isFlushing) {
    flushQueue();
  }
}

/**
 * Flush the queue of pending effects
 */
function flushQueue() {
  isFlushing = true;
  
  // Run computed effects first to update their dirty flags
  const computedEffects = [...computedQueue];
  computedQueue.clear();
  computedEffects.forEach(effect => effect());
  
  // Then run regular effects
  const effects = [...effectQueue];
  effectQueue.clear();
  effects.forEach(effect => effect());
  
  isFlushing = false;
}

/**
 * Creates a computed property that automatically updates
 * @param {Function} getter - The getter function for the computed value
 * @returns {Object} - An object with a .value property
 */
export function computed(getter) {
  let value;
  let dirty = true;
  
  const update = () => {
    if (dirty) {
      value = getter();
      dirty = false;
    }
  };
  
  const effectFn = () => {
    if (!dirty) {
      // Only mark dirty and trigger if value was clean
      dirty = true;
      trigger(computedRef, 'value');
    }
  };
  
  // Mark as computed effect for priority scheduling
  effectFn.isComputed = true;
  
  const computedRef = {
    get value() {
      // Track the computed value access first
      track(computedRef, 'value');
      
      if (dirty) {
        const prevEffect = activeEffect;
        activeEffect = effectFn;
        
        // Clear old dependencies
        const deps = effectDeps.get(effectFn);
        if (deps) {
          deps.forEach(({ target, key }) => {
            const depsMap = targetMap.get(target);
            if (depsMap) {
              const dep = depsMap.get(key);
              if (dep) {
                dep.delete(effectFn);
              }
            }
          });
        }
        effectDeps.delete(effectFn);
        
        value = getter();
        activeEffect = prevEffect;
        dirty = false;
      }
      
      return value;
    }
  };
  
  return computedRef;
}

/**
 * Creates an effect that runs when dependencies change
 * @param {Function} fn - The effect function to run
 * @returns {Function} - A function to stop the effect
 */
export function effect(fn) {
  const effectFn = () => {
    activeEffect = effectFn;
    effectStack.push(effectFn);
    
    // Clear previous dependencies for this effect
    effectDeps.delete(effectFn);
    
    fn();
    
    effectStack.pop();
    activeEffect = effectStack[effectStack.length - 1] || null;
  };
  
  // Run immediately
  effectFn();
  
  // Return a stop function
  return () => {
    // Remove this effect from all its dependencies
    const deps = effectDeps.get(effectFn);
    if (deps) {
      deps.forEach(({ target, key }) => {
        const depsMap = targetMap.get(target);
        if (depsMap) {
          const dep = depsMap.get(key);
          if (dep) {
            dep.delete(effectFn);
          }
        }
      });
      effectDeps.delete(effectFn);
    }
  };
}

/**
 * Watch a reactive value and run a callback when it changes
 * @param {Function|Object} source - Either a getter function or a reactive object
 * @param {Function} callback - The callback to run on changes
 * @returns {Function} - A function to stop watching
 */
export function watch(source, callback) {
  let getter;
  let oldValue;
  
  if (typeof source === 'function') {
    getter = source;
  } else {
    getter = () => source.value;
  }
  
  const stop = effect(() => {
    const newValue = getter();
    if (oldValue !== undefined) {
      callback(newValue, oldValue);
    }
    oldValue = newValue;
  });
  
  return stop;
}

/**
 * Batch multiple state updates to trigger effects only once
 * @param {Function} fn - The function containing state updates
 */
export function batch(fn) {
  const updates = [];
  const originalTrigger = trigger;
  
  // Override trigger to collect updates
  global.trigger = (target, key) => {
    updates.push({ target, key });
  };
  
  fn();
  
  // Restore original trigger
  global.trigger = originalTrigger;
  
  // Execute all triggers
  updates.forEach(({ target, key }) => {
    trigger(target, key);
  });
}

// Export all functions as default object too
export default {
  reactive,
  ref,
  computed,
  effect,
  watch,
  batch
};
