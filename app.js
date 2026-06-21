const introScreen = document.querySelector("#introScreen");
const breakfastScreen = document.querySelector("#breakfastScreen");
const continueButton = document.querySelector("#continueButton");
const breakfastForm = document.querySelector("#breakfastForm");
const orderPreview = document.querySelector("#orderPreview");
const mainChoice = document.querySelector("#mainChoice");
const omeletteFixins = document.querySelector("#omeletteFixins");
const sendOrderButton = document.querySelector("#sendOrderButton");
const sideInputs = [...document.querySelectorAll('input[name="side"]')];
const fixinInputs = [...document.querySelectorAll('input[name="fixin"]')];
const orderRecipients = [
  "henryrdurso@gmail.com",
  "johnsdurso@gmail.com",
  "amyrdurso@gmail.com"
];

continueButton.addEventListener("click", () => {
  introScreen.classList.remove("is-active");
  breakfastScreen.classList.add("is-active");
  document.querySelector("#mainChoice").focus();
});

breakfastForm.addEventListener("change", () => {
  updateOmeletteFixins();
  limitSideChoices();
  updateOrderPreview();
});

sendOrderButton.addEventListener("click", () => {
  const order = getOrderDetails();
  const subject = "Dad's Father's Day breakfast order";
  const body = [
    "Dad's Father's Day breakfast order:",
    "",
    `Main: ${order.main || "No main selected yet"}`,
    order.fixins.length ? `Omelette fix-ins: ${order.fixins.join(", ")}` : "",
    order.sides.length ? `Sides: ${order.sides.join(", ")}` : "Sides: No sides selected yet",
    `Drink: ${order.drink || "No drink selected yet"}`
  ].filter((line) => line !== "").join("\n");
  const mailto = `mailto:${orderRecipients.join(",")}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;

  window.location.href = mailto;
});

function updateOmeletteFixins() {
  const isOmelette = mainChoice.value === "omelette";
  omeletteFixins.hidden = !isOmelette;

  if (!isOmelette) {
    fixinInputs.forEach((input) => {
      input.checked = false;
    });
  }
}

function limitSideChoices() {
  const selectedSides = sideInputs.filter((input) => input.checked);
  const reachedLimit = selectedSides.length >= 2;

  sideInputs.forEach((input) => {
    input.disabled = reachedLimit && !input.checked;
  });
}

function updateOrderPreview() {
  const order = getOrderDetails();
  const choices = [
    order.main,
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

function getOrderDetails() {
  const formData = new FormData(breakfastForm);
  const main = formData.get("main");
  const sides = formData.getAll("side");
  const fixins = main === "omelette" ? formData.getAll("fixin") : [];
  const drink = formData.get("drink");

  return {
    main,
    sides,
    fixins,
    drink
  };
}
