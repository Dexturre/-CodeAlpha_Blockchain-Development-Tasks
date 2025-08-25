// SPDX-License-Identifier: MIT
pragma solidity ^0.8.0;

contract SimpleStorage {
    uint256 private storedValue;
    
    // Function to increment the stored value by 1
    function increment() public {
        storedValue += 1;
    }
    
    // Function to decrement the stored value by 1
    function decrement() public {
        require(storedValue > 0, "Value cannot be negative");
        storedValue -= 1;
    }
    
    // Function to read the stored value (public getter)
    function getValue() public view returns (uint256) {
        return storedValue;
    }
    
    // Alternative: Make the variable public for automatic getter
    // uint256 public storedValue;
}
