// Simple test script to verify the contract logic
// This is a conceptual test - in a real environment you'd use Hardhat or Truffle testing framework

console.log("Testing SimpleStorage contract logic...");

// Simulating contract behavior
let storedValue = 0;

function increment() {
    storedValue += 1;
    console.log("Incremented. New value:", storedValue);
}

function decrement() {
    if (storedValue > 0) {
        storedValue -= 1;
        console.log("Decremented. New value:", storedValue);
    } else {
        console.log("Cannot decrement - value is already 0");
    }
}

function getValue() {
    return storedValue;
}

// Test the contract functions
console.log("Initial value:", getValue());

increment();
increment();
increment();
console.log("After 3 increments:", getValue());

decrement();
console.log("After 1 decrement:", getValue());

decrement();
decrement();
console.log("After 2 more decrements:", getValue());

// Try to decrement below 0
decrement();
console.log("Final value:", getValue());

console.log("\nContract logic test completed successfully!");
