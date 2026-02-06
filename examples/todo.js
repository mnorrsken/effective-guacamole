/**
 * Todo List Example - Demonstrates more complex state management
 */

import { reactive, computed, effect, watch } from '../src/index.js';

console.log('📝 ReactiveFlow Todo List Example\n');

// Create a reactive todo list
const todoList = reactive({
  todos: [],
  filter: 'all', // 'all', 'active', 'completed'
  
  addTodo(text) {
    this.todos.push({
      id: Date.now(),
      text,
      completed: false
    });
  },
  
  toggleTodo(id) {
    const todo = this.todos.find(t => t.id === id);
    if (todo) {
      todo.completed = !todo.completed;
    }
  },
  
  removeTodo(id) {
    const index = this.todos.findIndex(t => t.id === id);
    if (index !== -1) {
      this.todos.splice(index, 1);
    }
  },
  
  setFilter(filter) {
    this.filter = filter;
  }
});

// Computed properties
const filteredTodos = computed(() => {
  switch (todoList.filter) {
    case 'active':
      return todoList.todos.filter(t => !t.completed);
    case 'completed':
      return todoList.todos.filter(t => t.completed);
    default:
      return todoList.todos;
  }
});

const totalCount = computed(() => todoList.todos.length);
const activeCount = computed(() => todoList.todos.filter(t => !t.completed).length);
const completedCount = computed(() => todoList.todos.filter(t => t.completed).length);

// Effect to display current state
effect(() => {
  console.log(`\n📋 Filter: ${todoList.filter}`);
  console.log(`📊 Stats: ${totalCount.value} total, ${activeCount.value} active, ${completedCount.value} completed`);
  console.log('Todos:');
  filteredTodos.value.forEach(todo => {
    const status = todo.completed ? '✅' : '⬜';
    console.log(`  ${status} ${todo.text}`);
  });
});

// Watch for completion milestones
watch(
  () => completedCount.value,
  (newVal, oldVal) => {
    if (newVal > oldVal && newVal === totalCount.value) {
      console.log('\n🎉 All todos completed!');
    }
  }
);

// Simulate todo list usage
console.log('\n--- Adding todos ---');
todoList.addTodo('Learn ReactiveFlow');
todoList.addTodo('Build an app');
todoList.addTodo('Deploy to production');

console.log('\n--- Completing first todo ---');
const firstTodoId = todoList.todos[0].id;
todoList.toggleTodo(firstTodoId);

console.log('\n--- Filtering to active todos ---');
todoList.setFilter('active');

console.log('\n--- Completing all remaining todos ---');
todoList.todos.forEach(todo => {
  if (!todo.completed) {
    todoList.toggleTodo(todo.id);
  }
});

console.log('\n--- Showing completed todos ---');
todoList.setFilter('completed');

console.log('\n✅ Todo list example complete!');
