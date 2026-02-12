// Teste de criação de despesa de veículo
const testData = {
  vehicleId: "rav4-2024",
  description: "Teste de abastecimento",
  amount: 350.50,
  expenseType: "fuel",
  date: new Date().toISOString(),
  odometer: 15000,
  fuelType: "gasoline",
  quantity: 45.5,
  pricePerLiter: 7.70,
  station: "Posto Shell"
};

console.log("Dados de teste:");
console.log(JSON.stringify(testData, null, 2));

// Simular o que a API espera
const apiExpected = {
  vehicleId: testData.vehicleId,
  description: testData.description,
  amount: testData.amount,
  expenseType: testData.expenseType,
  date: testData.date,
  odometer: testData.odometer,
  fuelType: testData.fuelType,
  quantity: testData.quantity,
  pricePerLiter: testData.pricePerLiter,
  station: testData.station
};

console.log("\nO que a API espera:");
console.log(JSON.stringify(apiExpected, null, 2));
