
// 1. Our starter food database
// Nutrition values are estimates for the specified serving.

let foods = {};

async function loadFoods() {
  try {
    const response = await fetch("data/foods.json");

    if (!response.ok) {
      throw new Error("Database file could not be found");
    }

    foods = await response.json();

    console.log("Food database loaded!", foods);

    startApp();

  } catch (error) {
    console.error("Database loading failed:", error);
    alert("Could not load the food database. Please refresh.");
  }
}


// 2. Connect JavaScript to our HTML elements

function startApp() {

const foodForm = document.getElementById("food-form");
const foodSearch = document.getElementById("food-search");
const quantityInput = document.getElementById("quantity");
const unitSelect = document.getElementById("unit");
const foodList = document.getElementById("food-list");

const proteinDisplay = document.getElementById("total-protein");
const caloriesDisplay = document.getElementById("total-calories");
const fibreDisplay = document.getElementById("total-fibre");


// 3. Store today's food entries

const today = new Date().toLocaleDateString();

let savedData = JSON.parse(localStorage.getItem("foodEntries"));

let foodEntries = savedData && savedData.date === today
  ? savedData.entries.map(entry => ({
      ...entry,
      time: new Date(entry.time)
    }))
  : [];
// 4. Set the correct unit when a known food is entered

foodSearch.addEventListener("change", function () {
  const foodName = foodSearch.value.trim().toLowerCase();
  const food = foods[foodName];

  if (food) {
    unitSelect.innerHTML = "";

    const option = document.createElement("option");
    option.value = food.unit;
    option.textContent = food.unit;

    unitSelect.appendChild(option);
  }
});


// 5. Add food when the form is submitted

foodForm.addEventListener("submit", function (event) {
  event.preventDefault();

  const foodName = foodSearch.value.trim().toLowerCase();
  const quantity = Number(quantityInput.value);
  const food = foods[foodName];

  if (!food) {
    alert("Food not found in our database yet.");
    return;
  }

  if (!Number.isFinite(quantity) || quantity <= 0) {
    alert("Please enter a valid quantity.");
    return;
  }

  if (unitSelect.value !== food.unit) {
    alert("Please select the correct unit for this food.");
    return;
  }

  const multiplier = quantity / food.amount;

  const entry = {
    name: foodName.charAt(0).toUpperCase() + foodName.slice(1),
    quantity: quantity,
    unit: food.unit,
    protein: food.protein * multiplier,
    calories: food.calories * multiplier,
    fibre: food.fibre * multiplier,
    time: new Date()
  };

  foodEntries.push(entry);

  updateFoodLog();



  foodForm.reset();

  // Restore the default unit options
  unitSelect.innerHTML = `
    <option value="g">Grams (g)</option>
    <option value="ml">Millilitres (ml)</option>
    <option value="piece">Piece</option>
      <option value="glass">Glass</option>
  `;
});


// 6. Display the food entries and calculate totals


function updateFoodLog() {
  foodList.innerHTML = "";

  let totalProtein = 0;
  let totalCalories = 0;
  let totalFibre = 0;

  foodEntries.forEach(function (entry, index) {
    totalProtein += entry.protein;
    totalCalories += entry.calories;
    totalFibre += entry.fibre;

    const listItem = document.createElement("li");

    const time = entry.time.toLocaleTimeString([], {
      hour: "2-digit",
      minute: "2-digit"
    });

    const timeDisplay = document.createElement("span");
    timeDisplay.className = "food-time";
    timeDisplay.textContent = time;

    const foodDetails = document.createElement("span");
    foodDetails.className = "food-details";
    foodDetails.textContent =
      `${entry.name} (${entry.quantity} ${entry.unit}) | ` +
      `${entry.protein.toFixed(1)}g protein, ` +
      `${entry.calories.toFixed(0)} kcal, ` +
      `${entry.fibre.toFixed(1)}g fibre`;

    listItem.append(timeDisplay, foodDetails);

    const removeButton = document.createElement("button");
    removeButton.type = "button";
    removeButton.textContent = "Remove";

    removeButton.addEventListener("click", function () {
      foodEntries.splice(index, 1);
      updateFoodLog();
    });

    listItem.appendChild(removeButton);
    foodList.appendChild(listItem);
  });

  proteinDisplay.textContent = totalProtein.toFixed(1) + " g";
  caloriesDisplay.textContent = totalCalories.toFixed(0) + " kcal";
  fibreDisplay.textContent = totalFibre.toFixed(1) + " g";

  // Save the latest food entries
  localStorage.setItem("foodEntries", JSON.stringify({
    date: today,
    entries: foodEntries
  }));
}

updateFoodLog();
}
loadFoods();