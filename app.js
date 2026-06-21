// Grab the main pieces of the page so the script can update them.
const introScreen = document.querySelector("#introScreen");
const breakfastScreen = document.querySelector("#breakfastScreen");
const continueButton = document.querySelector("#continueButton");
const breakfastForm = document.querySelector("#breakfastForm");
const orderPreview = document.querySelector("#orderPreview");
const mainChoice = document.querySelector("#mainChoice");
const omeletteFixins = document.querySelector("#omeletteFixins");
const sendOrderButton = document.querySelector("#sendOrderButton");
const eggCountGroup = document.querySelector("#eggCountGroup");
const eggCount = document.querySelector("#eggCount");
const sideInputs = [...document.querySelectorAll('input[name="side"]')];
const fixinInputs = [...document.querySelectorAll('input[name="fixin"]')];

// These are the email recipients for the breakfast order draft.
const orderRecipients = [
  "henryrdurso@gmail.com",
  "johnsdurso@gmail.com",
  "amyrdurso@gmail.com"
];

// Continue hides the greeting screen and shows the breakfast form.
continueButton.addEventListener("click", () => {
  introScreen.classList.remove("is-active");
  breakfastScreen.classList.add("is-active");
  document.querySelector("#mainChoice").focus();
});

// Whenever Dad changes the form, update the dynamic controls and the live order preview.
breakfastForm.addEventListener("change", () => {
  updateOmeletteFixins();
  updateEggCount();
  limitSideChoices();
  updateOrderPreview();
});

// Opens a ready-to-send email draft with the current order.
sendOrderButton.addEventListener("click", () => {
  const order = getOrderDetails();
  const subject = "Dad's Father's Day breakfast order";
  const body = [
    "Dad's Father's Day breakfast order:",
    "",
    `Main: ${order.main || "No main selected yet"}`,
    order.eggCount ? `Egg count: ${order.eggCount}` : "",
    order.fixins.length ? `Omelette fix-ins: ${order.fixins.join(", ")}` : "",
    order.sides.length ? `Sides: ${order.sides.join(", ")}` : "Sides: No sides selected yet",
    `Drink: ${order.drink || "No drink selected yet"}`
  ].filter((line) => line !== "").join("\n");
  const mailto = `mailto:${orderRecipients.join(",")}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;

  window.location.href = mailto;
});

// Shows omelette fix-ins only when omelette is selected.
// If Dad switches away from omelette, old fix-in choices are cleared.
function updateOmeletteFixins() {
  const isOmelette = mainChoice.value === "omelette";
  omeletteFixins.hidden = !isOmelette;

  if (!isOmelette) {
    fixinInputs.forEach((input) => {
      input.checked = false;
    });
  }
}

// Shows the egg-count dropdown for egg-based mains.
// If Dad switches to another main, the egg count is cleared.
function updateEggCount() {
  const needsEggCount = mainChoice.value === "fried eggs" || mainChoice.value === "omelette" || mainChoice.value === "scrambled eggs";
  eggCountGroup.hidden = !needsEggCount;

  if (!needsEggCount) {
    eggCount.value = "";
  }
}

// Dad can choose no more than two sides.
// Once two are checked, the remaining side checkboxes are temporarily disabled.
function limitSideChoices() {
  const selectedSides = sideInputs.filter((input) => input.checked);
  const reachedLimit = selectedSides.length >= 2;

  sideInputs.forEach((input) => {
    input.disabled = reachedLimit && !input.checked;
  });
}

// Updates the yellow order preview box under the form.
function updateOrderPreview() {
  const order = getOrderDetails();
  const choices = [
    order.main,
    order.eggCount ? `egg count: ${order.eggCount}` : "",
    order.fixins.length ? `fix-ins: ${order.fixins.join(", ")}` : "",
    order.sides.length ? `sides: ${order.sides.join(", ")}` : "",
    order.drink
  ].filter(Boolean);

  if (choices.length === 0) {
    orderPreview.textContent = "Waiting for Dad's breakfast order...";
    return;
  }

  orderPreview.textContent = `Dad's order so far: ${choices.join(", ")}.`;
}

// Reads the current form values and returns one order object.
// Both the preview and email button use this so they stay in sync.
function getOrderDetails() {
  const formData = new FormData(breakfastForm);
  const main = formData.get("main");
  const sides = formData.getAll("side");
  const fixins = main === "omelette" ? formData.getAll("fixin") : [];
  const eggCountValue = main === "fried eggs" || main === "omelette" || main === "scrambled eggs" ? formData.get("eggCount") : "";
  const drink = formData.get("drink");

  return {
    main,
    eggCount: eggCountValue,
    sides,
    fixins,
    drink
  };
}
