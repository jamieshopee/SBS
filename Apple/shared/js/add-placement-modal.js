export async function openAddPlacementModal(layouts = []) {
  if (!Array.isArray(layouts) || layouts.length === 0) return [];

  const modal = document.createElement("section");
  modal.className = "sbs-add-placement-modal";
  modal.setAttribute("role", "dialog");
  modal.setAttribute("aria-modal", "true");
  modal.setAttribute("aria-labelledby", "sbs-add-placement-title");

  const panel = document.createElement("div");
  panel.className = "sbs-add-placement-panel";

  const header = document.createElement("header");
  header.className = "sbs-add-placement-header";
  const title = document.createElement("h2");
  title.id = "sbs-add-placement-title";
  title.textContent = "增加版位";
  header.append(title);

  const body = document.createElement("div");
  body.className = "sbs-add-placement-body";
  const hint = document.createElement("p");
  hint.className = "sbs-add-placement-hint";
  hint.textContent = "請選擇要加入目前工作區的版位。";
  const list = document.createElement("div");
  list.className = "sbs-add-placement-list";

  const checkboxes = layouts.map((layout) => {
    const label = document.createElement("label");
    label.className = "sbs-add-placement-option";
    const input = document.createElement("input");
    input.type = "checkbox";
    input.value = layout.id;
    input.setAttribute("aria-label", layout.name);
    label.append(input, document.createTextNode(layout.name.replace(/^\d+_/, "")));
    list.append(label);
    return input;
  });
  body.append(hint, list);

  const footer = document.createElement("footer");
  footer.className = "sbs-add-placement-footer";
  const cancel = document.createElement("button");
  cancel.type = "button";
  cancel.className = "sbs-add-placement-cancel";
  cancel.textContent = "取消";
  const confirm = document.createElement("button");
  confirm.type = "button";
  confirm.className = "sbs-add-placement-confirm";
  confirm.textContent = "確認新增";
  confirm.disabled = true;
  footer.append(cancel, confirm);

  panel.append(header, body, footer);
  modal.append(panel);
  document.body.append(modal);

  let closed = false;
  let resolveResult;
  const resultPromise = new Promise((resolve) => { resolveResult = resolve; });

  const close = (result) => {
    if (closed) return;
    closed = true;
    document.removeEventListener("keydown", onKeydown);
    modal.remove();
    resolveResult(result);
  };
  const getSelectedIds = () => checkboxes.filter((input) => input.checked).map((input) => input.value);
  const syncConfirm = () => { confirm.disabled = getSelectedIds().length === 0; };
  const onKeydown = (event) => {
    if (event.key === "Escape") {
      event.preventDefault();
      close([]);
    }
  };

  checkboxes.forEach((input) => input.addEventListener("change", syncConfirm));
  cancel.addEventListener("click", () => close([]));
  confirm.addEventListener("click", () => close(getSelectedIds()));
  modal.addEventListener("click", (event) => {
    if (event.target === modal) close([]);
  });
  document.addEventListener("keydown", onKeydown);
  cancel.focus();

  return resultPromise;
}
