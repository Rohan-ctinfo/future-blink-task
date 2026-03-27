What is JavaScript?

JavaScript is a high-level, interpreted, and dynamically typed programming language mainly used to build interactive and dynamic web applications.
It runs in the browser to handle UI interactions, DOM manipulation, form validation, and API calls, and with Node.js, it can also run on the server side.
JavaScript supports:
Event-driven programming


Asynchronous operations (callbacks, promises, async/await)


Object-oriented and functional programming concepts

What is Node.js?

Node.js is a runtime environment that allows us to run JavaScript outside the browser, built on Chrome's V8 engine.

Node js is a non-blocking, event-driven I/O model. It doesn't create a new thread for every request like traditional servers (e.g., Apache). Instead, it handles multiple requests on a single thread using the Event Loop.


What is React.js?

React.js is a JavaScript library used for building user interfaces, especially for single-page applications (SPAs).

It was developed by Facebook (now Meta) and is mainly used to create reusable UI components.
Component-based architecture (UI is divided into reusable components)


Virtual DOM (improves performance by updating only necessary parts)


Unidirectional data flow


Uses Hooks like useState, useEffect for state and lifecycle management
What is Event-driven programming ?
Event-driven programming is a programming paradigm where the flow of the program is determined by events — like a user action, an HTTP request, a file read completing, or a database response.
Instead of the program executing line by line and waiting for each operation to finish, it registers a callback and moves on. When the event completes, the callback is triggered.
Simple real-world analogy — Think of a restaurant. The waiter doesn't stand at the kitchen waiting for one order to be ready before taking the next order. He takes multiple orders, submits them, and serves whichever is ready first. That's event-driven.
How it works in Node.js — Node.js has an Event Loop that constantly checks if any events have completed and executes their callbacks. This is why Node can handle thousands of concurrent requests on a single thread without blocking.
What is an event-driven I/O model ?
The event-driven I/O model is a non-blocking approach where I/O operations are handled asynchronously, and the system responds through events when tasks are completed. It helps Node.js handle multiple requests efficiently.
How Event-driven I/O solves this — Node.js uses libuv library under the hood which provides an event loop + thread pool. When an I/O operation is triggered:
Node registers the operation and a callback
Hands it off to the OS / thread pool
Moves on to handle the next request
When the I/O completes, the event loop picks up the callback and executes it
So the main thread is never sitting idle waiting — it's always processing something.
What is an Event Loop ?

The Event Loop is a mechanism in Node.js that manages asynchronous operations by continuously checking the call stack and callback queue, ensuring non-blocking execution even on a single thread.
How It Works (Step-by-Step):
Synchronous code executes first (goes to Call Stack).


Async operations (like setTimeout, DB calls, API calls) are sent to the system.


When they complete, their callbacks go into the callback queue.


The Event Loop checks if the call stack is empty.


If empty, it pushes callbacks from the queue to the stack for execution.


This process keeps running continuously.

What is a Thread Pool?

A Thread Pool is a group of worker threads used by Node.js to handle heavy or blocking operations in the background.
Even though Node.js is single-threaded, it uses a thread pool (from libuv) to perform tasks like:
File system operations (fs module)


Cryptography (hashing, encryption)


DNS lookup
Why Do We Need Thread Pool?
Node.js should not block the main thread.
So when a heavy task comes:
It is delegated to the thread pool.


The main thread continues handling other requests.


When the task finishes, the callback is pushed to the Event Loop queue.




Middleware

middleware is a function that runs between the request and the response cycle.
It has access to:
req → Request object


res → Response object


next → Function to pass control to the next middleware


When a client sends a request:
Request comes in


Middleware runs


It can:


Modify req or res


End the request-response cycle


Call next() to move to the next middleware


Finally, a response is sent

Types of Middleware 

Application Level 
Route Level
Built IN 
Error Handling

Use of Middleware 

Logging
Authentication
Parssing Json
Validation
Handling Error 
Cors Setup

What is Express.js
Express.js is a flexible, and fast web application framework for Node.js. It simplifies server-side development by providing robust features for building:
Web applications

REST API

A REST API (Representational State Transfer API) is a way for two applications to communicate over the internet using standard HTTP methods.

HTTP methods define the type of action a client wants to perform on a server.
They are part of the Hypertext Transfer Protocol (HTTP), which is used for communication between browsers/clients and servers.
Types
Get 
Post
Put 
Patch
Delete

Difference Between map() and forEach()
Both map() and forEach() are array methods used to loop through elements, but they have key differences in behavior and usage 


Feature                              map()                                                  forEach()
Returns      ✅ New array (transformed)                  ❌ undefined (no return) 
Chainable  ✅ Can chain methods (filter(), reduce())     ❌ No (since it returns undefined) 
Immutable  ✅ Original array unchanged   ❌ Modifies original array (if manually changed) 


Array Methods
ARRAY

An array is a special type of object that stores ordered collections of data (numbers, strings, objects, even other arrays). Arrays are zero-indexed (first element is at index 0). 

An array in JavaScript is an ordered, mutable collection of data that can hold multiple values under a single variable name 



array methods provide powerful ways to manipulate, transform, and iterate over arrays. 

1. Iteration Methods (Looping Through Arrays)

These methods execute a function for each element in the array. 

forEach() ,map() ,filter(), reduce(),some() ,every() 

1. forEach() : Executes a function for each element. =>arr.forEach(item =>
console.log(item))
2. map() : Creates a new array by transforming each element. => const doubled =
 arr.map(x => x  2)
3. filter() : Returns a new array with elements that pass a test. => const evens = arr.filter(x => x % 2 === 0)
4. reduce() : Reduces the array to a single value (e.g., sum). => const sum = arr.reduce((acc, x) => acc + x, 0)
5. some() : Checks if at least one element passes a test. => const hasNegative = arr.some(x => x < 0)
6. every() : Checks if all elements pass a test. => const allPositive = arr.every(x => x > 0)

2. Search & Query Methods

These methods find elements in an array. 

find() ,findIndex() ,includes() ,indexOf() 

1. find() : Returns the first matching element (or undefined). => const firstEven = arr.find(x => x % 2 === 0)
2. findIndex() : Returns the index of the first match (or -1). => const idx = arr.findIndex(x => x === 5)
3. includes() : Checks if an array contains a value (strict equality). => arr.includes(3) // true/false
4. indexOf() : Returns the first index of a value (or -1). => arr.indexOf('apple')

3. Array Modification Methods

These methods change the original array.

push() ,pop() ,shift() ,unshift() ,splice() ,reverse() ,sort() ,slice()

1. push() : Adds elements to the end of an array. => arr.push(4) → [1, 2, 3, 4]
2.  pop() : Removes the last element. => arr.pop() → [1, 2] (if original was [1, 2, 3])
3. shift() : Removes the first element. => arr.shift() → [2, 3] (if original was [1, 2, 3])
4. unshift() : Adds elements to the start of an array. => arr.unshift(0) → [0, 1, 2, 3]
5. splice() : Adds/removes elements at any position. => arr.splice(1, 1, 'new') → Removes 1 element at index 1 and inserts 'new'
6. reverse() : Reverses the array in place. => arr.reverse() → [3, 2, 1] (if original was [1, 2, 3])
7. sort() : Sorts the array in place (default: lexicographical). => arr.sort((a, b) => a - b) (numeric sort)

4. Utility Methods

These methods help manage arrays.

concat() ,join() ,flat() ,flatMap() ,Array.isArray() 

These methods execute a function for each element in the array. 

Higher-Order Functions (HOFs)
A Higher-Order Function (HOF) is a function that takes one or more functions as arguments or returns a function as its result.

Enable functional programming (cleaner, modular code).
Reduce code duplication (DRY principle).
Power array methods (map, filter, reduce).

Common Built-in HOFs

Array Methods (map, filter, reduce)

Lexical scope (or static scope)
Lexical scope means a variable's scope is determined by its location in the code during writing, not at runtime. Key behaviors: 

1.Inner functions can access variables from their outer (parent) functions.
2.Variables are looked up from the current scope → outer scopes → global scope.
3.Opposite of dynamic scope (where scope depends on calling context).

Lexical scope means that variable access is determined by where the code is written, not by where a function is called.
In JavaScript, a function can access variables from its own scope and from its parent scopes, because the scope is fixed at the time of writing the code. This is why inner functions can access variables from outer functions, which also enables closures.


Temporal Dead Zone (TDZ)
The Temporal Dead Zone (TDZ) is the period between start of their block and until variable declaration initialized (assigned a value). 

1.Variables in TDZ: let and const are in TDZ from the start of their block until their declaration line.
2. Accessing in TDZ: Throws a ReferenceError.
3.Why does TDZ exist? To prevent accidental usage before initialization (makes code safer).


Difference Between Var, Let & Const
1. var is function-scoped, hoisted (initialized as undefined), and allows re-declaration. 
2 let is block-scoped, hoisted but not initialized (TDZ), and allows reassignment but not re-declaration. 
3. const is block-scoped, hoisted (TDZ), and must be initialized during declaration. It cannot be reassigned.


What is Callback Hell?

Callback Hell happens when multiple asynchronous operations are nested inside each other using callbacks, making the code:
Hard to read 


Hard to maintain


Difficult to debug


It creates a pyramid-like structure, also called the "Pyramid of Doom".




Closures
A closure is a function that remembers and access variables from its outer (parent) scope, even after the outer function has return

Example :
 function outer() {
  const secret = "I'm a secret!";
  
  function inner() {
    console.log(secret); // Accesses 'secret' from outer scope
  }
  
  return inner; // Return the inner function (but it remembers 'secret')
}

What Are Streams?

Streams are objects that allow us to read or write data continuously in chunks, instead of loading the entire data into memory at once.
👉 Streams are mainly used when working with:
Large files


Network requests


Video/audio data


Real-time data transfer


Types Of Streams

Readable Stream
Writable Stream
Duplex Stream
Transform Stream

Difference Between process.nextTick() and setImmediate()
Both are used to execute code asynchronously in Node.js, but they run in different phases of the Event Loop.
process.nextTick()
👉 Executes immediately after the current operation completes,
 before the event loop continues.
It runs in the next tick queue (microtask queue).
setImmediate()
👉 Executes in the Check phase of the event loop
 (after I/O events).
What is a Microtask?
A microtask is a task that runs immediately after the current synchronous code finishes,
 before the event loop moves to the next phase.
🔹 Examples of Microtasks:
process.nextTick() (Node.js)


Promise.then()


Promise.catch()


queueMicrotask()
What is a Macrotask?
A macrotask (also called task) runs in the normal event loop phases.
🔹 Examples of Macrotasks:
setTimeout()


setInterval()


setImmediate() (Node.js)


I/O operations

How do you handle unhandled promise rejections?

In Node.js, an unhandled rejection happens when A Promise is rejected
Options
Always Handle Rejections Properly Using .catch() % Using try/catch with async/await
Global Handler for Unhandled Rejections




How would you optimize a slow Node.js API?

To optimize a slow Node.js API, I first
 identify the cause to slow down. 
Then I optimize database queries by adding indexes and avoiding N+1 queries.
 I implement caching using Redis, 
make async operations parallel using Promise.all,
 reduce payload size with pagination, and ensure non-blocking code.
 For CPU-heavy tasks, I use worker threads or clustering to utilize multiple cores.

How do you handle CPU-intensive tasks in Node?

CPU-intensive tasks in Node.js should not block the main event loop. I handle them by using worker threads, background job queues, or offloading to separate services, and by processing large data in streams. This keeps the server responsive and scalable.
What is Idempotency?
Idempotency is a property of an operation where performing it multiple times has the same effect as performing it once.
In other words:
No matter how many times you repeat the request, the result on the server remains the same.
Prevents duplicate actions due to retries


Ensures safe handling of network failures


Important for financial transactions, updates, and deletes
















Check duplicate in an array 
Reverse a string 
First non repeating character on string 
Flat an array 
How to optimise and reduce time 
Sort an array in description and asc



What is JWT authentication?

JWT authentication is a method of securely transmitting information between parties as a JSON object. 

JWT stands for JSON Web Token. It’s a compact, URL-safe token that represents claims (data) about a user or system.

What is a Transaction?
A transaction is a sequence of database operations treated as a single, atomic unit of work. It ensures that all operations either fully succeed or fully fail. Transactions help maintain data integrity, especially when multiple operations depend on each other.
Key properties – ACID
Atomicity – All operations succeed or none do.


Consistency – Database moves from one valid state to another.


Isolation – Concurrent transactions don’t interfere inappropriately.


Durability – Once committed, changes are permanent.


Example:
 Transferring $100 from Alice’s account to Bob’s account:
Debit $100 from Alice


Credit $100 to Bob


If the second step fails, the first step should be undone. That’s what a transaction ensures.

What Are Isolation Levels?
Isolation levels define how/when the changes made by one transaction are visible to other concurrent transactions. They control concurrency behavior and prevent issues like dirty reads, non-repeatable reads, and phantom reads.


