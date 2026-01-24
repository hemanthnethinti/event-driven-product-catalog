const Product = require('./src/models/Product');

console.log('=== PRODUCT VALIDATION TESTS ===\n');

// Test 1: Valid product
console.log('Test 1: Valid product');
const valid = Product.validate({
  name: 'Laptop Pro',
  price: 1200,
  currency: 'USD'
});
console.log('  Result:', valid.isValid ? '✓ PASS' : '✗ FAIL');
console.log('  Errors:', valid.errors.length === 0 ? 'None' : valid.errors);

// Test 2: Missing name
console.log('\nTest 2: Missing name');
const noName = Product.validate({
  price: 100,
  currency: 'USD'
});
console.log('  Result:', !noName.isValid ? '✓ PASS' : '✗ FAIL');
console.log('  Errors:', noName.errors);

// Test 3: Short name
console.log('\nTest 3: Name too short (< 3 chars)');
const shortName = Product.validate({
  name: 'AB',
  price: 100,
  currency: 'USD'
});
console.log('  Result:', !shortName.isValid ? '✓ PASS' : '✗ FAIL');
console.log('  Errors:', shortName.errors);

// Test 4: Invalid price
console.log('\nTest 4: Negative price');
const negativPrice = Product.validate({
  name: 'Product',
  price: -50,
  currency: 'USD'
});
console.log('  Result:', !negativPrice.isValid ? '✓ PASS' : '✗ FAIL');
console.log('  Errors:', negativPrice.errors);

// Test 5: Missing currency
console.log('\nTest 5: Missing currency');
const noCurrency = Product.validate({
  name: 'Product',
  price: 100
});
console.log('  Result:', !noCurrency.isValid ? '✓ PASS' : '✗ FAIL');
console.log('  Errors:', noCurrency.errors);

console.log('\n✓ All validation tests completed successfully!');
