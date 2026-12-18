// SPX 開獎秀 — 線上／電子BN：右欄正式 Controls
// ---------------------------------------------------------------------------
// 既有正式控制項：
//   主標／副標／小字 1／小字 2 四個文字欄
//   背景色／主標色／副標色／小字色 四個顏色
//   Logo Mode：Auto／Orange／White
//   目前版位不提供 QR Code 控制。
//
// 小字 1 與小字 2 共用同一個小字顏色，不新增第二個小字顏色控制。
// 沒有 KV：不建立任何 KV 控制、state 或 placeholder。
//
// 本檔不綁定任何單一版位：文字欄位、上限與顏色欄位一律由傳入的
// layout descriptor 提供（layout.textOrder／layout.text／layout.colorFields）。
//
// weighted count（四欄共用，Jamie 正式規則）：中文 = 1 unit；英文／數字／符號 = 0.5 unit。
// 上限由各 layout 的 field.limit 提供（online-bn 目前全版位共通 8 / 7 / 18 / 18）。
//
// 超限行為為最小 fail-closed rollback：
//   還原 input.value 到 lastValidValue、不更新 state、不 rerender、
//   不截斷字串、不彈窗。
//
// IME：composition 期間不做 rollback（避免未選字的中間態被誤判而清掉輸入）；
//   compositionend 後完整驗證一次，超限才 rollback。
//
// 本檔不碰 Canvas、不碰 renderer、不保存 state 擁有權（state 由 online-bn.js 持有）。
// ---------------------------------------------------------------------------

import { LOGO_MODES } from "./logo-auto.js";
import { countTextUnits, formatUnits } from "./text-validation.js";
import { applyBanwords } from "../../../js/banwords.js";

const LOGO_MODE_LABELS = Object.freeze({ auto: "自動", orange: "黑色", white: "白色" });

const HEX_PATTERN = /^#([0-9a-f]{6})$/i;
let textSectionExpanded = false;

export function normalizeHex(value) {
  const match = HEX_PATTERN.exec(String(value ?? "").trim());
  return match ? `#${match[1].toLowerCase()}` : null;
}

function createSection(number, title) {
  const section = document.createElement("section");
  section.className = "obn-control-card";
  const heading = document.createElement("h3");
  heading.className = "obn-control-heading";
  const index = document.createElement("span");
  index.className = "obn-control-number";
  index.textContent = number;
  index.setAttribute("aria-hidden", "true");
  heading.append(index, document.createTextNode(title));
  section.append(heading);
  return section;
}

function createCollapsibleTextSection(number, title) {
  const section = createSection(number, title);
  const heading = section.querySelector(".obn-control-heading");
  const content = document.createElement("div");
  content.className = "obn-collapsible-content";
  content.id = "obn-text-controls-content";

  const chevron = document.createElement("span");
  chevron.className = "obn-chevron";
  chevron.setAttribute("aria-hidden", "true");
  heading.classList.add("obn-collapsible-heading");
  heading.setAttribute("role", "button");
  heading.setAttribute("tabindex", "0");
  heading.setAttribute("aria-controls", content.id);

  const sync = () => {
    section.classList.toggle("is-expanded", textSectionExpanded);
    content.hidden = !textSectionExpanded;
    heading.setAttribute("aria-expanded", String(textSectionExpanded));
    chevron.textContent = textSectionExpanded ? "⌃" : "⌄";
  };
  const toggle = () => {
    textSectionExpanded = !textSectionExpanded;
    sync();
  };
  heading.addEventListener("click", toggle);
  heading.addEventListener("keydown", (event) => {
    if (event.key !== "Enter" && event.key !== " ") return;
    event.preventDefault();
    toggle();
  });
  heading.append(chevron);
  section.append(content);
  sync();
  return { section, content };
}

function createTextField(field, state, onChange, onTextChange, banwordRules, banwordLoadError) {
  const wrapper = document.createElement("div");
  wrapper.className = "obn-field";

  const label = document.createElement("label");
  label.className = "obn-field-label";
  label.htmlFor = `obn-text-${field.id}`;
  label.textContent = field.id === "small1" ? "小字"
    : field.id === "small2" ? "小字 - 第二行" : field.label;

  const counter = document.createElement("span");
  counter.className = "obn-field-counter";

  const message = document.createElement("p");
  message.className = "obn-field-message";
  message.setAttribute("aria-live", "polite");
  message.hidden = true;

  const head = document.createElement("div");
  head.className = "obn-field-head";
  head.append(label, counter);

  const input = document.createElement("input");
  input.className = "obn-text-input";
  input.id = `obn-text-${field.id}`;
  input.type = "text";
  input.autocomplete = "off";
  input.value = state.text[field.id];

  let lastValidValue = input.value;
  let isComposing = false;

  function paintCounter(value) {
    counter.textContent = `${formatUnits(countTextUnits(value))} / ${field.limit} 字`;
  }

  function paintMessage(messages = [], isError = false) {
    message.textContent = messages.join("；");
    message.classList.toggle("is-error", isError);
    message.hidden = messages.length === 0;
  }

  function commit(value) {
    const result = banwordRules
      ? applyBanwords(value, banwordRules)
      : { text: value, blocked: false, messages: [] };
    if (countTextUnits(result.text) > field.limit) {
      rollback();
      paintMessage([`自動替換後超過 ${field.limit} 字上限，請修改文字。`], true);
      return;
    }
    input.value = result.text;
    lastValidValue = result.text;
    state.text[field.id] = result.text;
    if (typeof onTextChange === "function") onTextChange(field.id, result.text);
    paintCounter(result.text);
    paintMessage(result.messages, result.blocked);
    onChange();
  }

  // 超限 rollback：還原到上一個合法值，不更新 state、不 rerender、不截斷。
  function rollback() {
    input.value = lastValidValue;
    paintCounter(lastValidValue);
  }

  input.addEventListener("compositionstart", () => {
    isComposing = true;
  });

  input.addEventListener("compositionend", () => {
    isComposing = false;
    const value = input.value;
    if (countTextUnits(value) > field.limit) {
      // composition 期間可能已把中間態寫入 state，這裡一併還原並重繪。
      rollback();
      if (state.text[field.id] !== lastValidValue) {
        state.text[field.id] = lastValidValue;
        if (typeof onTextChange === "function") onTextChange(field.id, lastValidValue);
        onChange();
      }
      return;
    }
    commit(value);
  });

  input.addEventListener("input", () => {
    const value = input.value;
    // composition 進行中：給即時預覽，但不做驗證與 rollback。
    if (isComposing) {
      state.text[field.id] = value;
      if (typeof onTextChange === "function") onTextChange(field.id, value);
      paintCounter(value);
      onChange();
      return;
    }
    if (countTextUnits(value) > field.limit) {
      rollback();
      return;
    }
    commit(value);
  });

  paintCounter(input.value);
  if (banwordLoadError) {
    input.disabled = true;
    paintMessage([banwordLoadError], true);
  }
  wrapper.append(head, input, message);
  return wrapper;
}

function createColorField(
  field,
  state,
  onChange,
  afterChange,
  onColorChange,
  pickerGroups,
  { compact = false } = {}
) {
  const wrapper = document.createElement("div");
  wrapper.className = compact ? "obn-color-picker-only" : "obn-field obn-color-field";

  if (!compact) {
    const label = document.createElement("label");
    label.className = "obn-field-label";
    label.htmlFor = `obn-color-${field.id}`;
    label.textContent = field.label;
    wrapper.append(label);
  }

  const input = document.createElement("input");
  input.className = "obn-color-input";
  input.id = `obn-color-${field.id}`;
  input.type = "color";
  input.setAttribute("aria-label", `${field.label}選色`);
  input.title = `${field.label}選色`;
  input.value = normalizeHex(state.colors[field.id]) ?? "#000000";

  const group = pickerGroups.get(field.id) ?? [];
  group.push(input);
  pickerGroups.set(field.id, group);

  input.addEventListener("input", () => {
    const next = normalizeHex(input.value);
    if (next === null) return;
    state.colors[field.id] = next;
    group.forEach((picker) => { picker.value = next; });
    if (typeof onColorChange === "function") onColorChange(field.id, next);
    if (typeof afterChange === "function") afterChange();
    onChange();
  });

  wrapper.append(input);
  return wrapper;
}

function createLogoModeField(state, onChange, onLogoModeChange) {
  const fieldset = document.createElement("fieldset");
  fieldset.className = "obn-logo-mode";
  fieldset.setAttribute("aria-label", "Logo");

  const group = document.createElement("div");
  group.className = "obn-radio-group";

  LOGO_MODES.forEach((mode) => {
    const label = document.createElement("label");
    label.className = "obn-radio";

    const radio = document.createElement("input");
    radio.type = "radio";
    radio.name = "obn-logo-mode";
    radio.value = mode;
    radio.checked = state.logoMode === mode;

    radio.addEventListener("change", () => {
      if (!radio.checked) return;
      // 只保存 mode；variant 一律由 renderer 於每次 render 當場解算。
      state.logoMode = mode;
      if (typeof onLogoModeChange === "function") onLogoModeChange(mode);
      onChange();
    });

    label.append(radio, document.createTextNode(LOGO_MODE_LABELS[mode]));
    group.append(label);
  });

  fieldset.append(group);
  return { fieldset };
}

function createProductImageSection({
  layout,
  state,
  productScaleLimit = 1,
  hasProductComposition = false,
  onEditProductComposition,
  onProductScaleChange
}) {
  const section = createSection("04", "商品圖片");
  const button = document.createElement("button");
  button.type = "button";
  button.className = "obn-file-button";
  button.textContent = "編輯商品圖片";
  button.addEventListener("click", () => onEditProductComposition?.());
  section.append(button);

  if (layout.productImage?.scaling) {
    const scaleWrapper = document.createElement("div");
    scaleWrapper.className = "obn-product-scale";

    const scaleHead = document.createElement("div");
    scaleHead.className = "obn-product-scale-head";
    const scaleLabel = document.createElement("span");
    scaleLabel.className = "obn-field-label";
    scaleLabel.textContent = "商品大小";
    const scaleValue = document.createElement("span");
    scaleValue.className = "obn-field-counter";
    const paintScale = (value) => {
      const percent = Math.round(Number(value) * 100);
      scaleValue.textContent = `${percent}%`;
    };
    paintScale(state.productScale ?? 1);
    scaleHead.append(scaleLabel, scaleValue);

    const slider = document.createElement("input");
    slider.className = "obn-product-scale-slider";
    slider.type = "range";
    slider.min = "0.5";
    slider.max = String(Math.max(1, Math.floor(productScaleLimit * 100) / 100));
    slider.step = "0.01";
    slider.value = String(Math.min(state.productScale ?? 1, Number(slider.max)));
    slider.disabled = !hasProductComposition;
    slider.setAttribute("aria-label", "商品大小");
    slider.addEventListener("input", () => {
      const value = Number(slider.value);
      paintScale(value);
      onProductScaleChange?.(value);
    });

    const resetScale = document.createElement("button");
    resetScale.type = "button";
    resetScale.className = "obn-file-button obn-product-scale-reset";
    resetScale.textContent = "恢復預設大小";
    resetScale.disabled = !hasProductComposition;
    resetScale.addEventListener("click", () => {
      slider.value = "1";
      paintScale(1);
      onProductScaleChange?.(1);
    });

    scaleWrapper.append(scaleHead, slider, resetScale);
    section.append(scaleWrapper);
  }
  return { section };
}

function createCtaSection({ layout, state, onChange, onCtaChange }) {
  const section = createSection("05", "CTA");
  const heading = section.querySelector(".obn-control-heading");
  const colors = document.createElement("div");
  colors.className = "obn-cta-colors";
  [["cta-background", "底色", "background"], ["cta-text-color", "字色", "textColor"]]
    .forEach(([id, labelText, key]) => {
      const wrapper = document.createElement("label");
      wrapper.className = "obn-field-label";
      wrapper.htmlFor = id;
      wrapper.textContent = labelText;
      const picker = document.createElement("input");
      picker.className = "obn-color-input";
      picker.id = id;
      picker.type = "color";
      picker.value = state.cta[key];
      picker.addEventListener("input", () => {
        state.cta[key] = picker.value.toLowerCase();
        onCtaChange?.({ ...state.cta });
        onChange();
      });
      wrapper.append(picker);
      colors.append(wrapper);
    });
  heading.append(colors);
  return section;
}

function createImportSection({ importStatus, onImportFile, onImportJson, disabled = false }) {
  const section = createSection("01", "匯入工單 Excel 或暫存檔");
  const input = document.createElement("input");
  input.className = "obn-file-input";
  input.id = "obn-work-order-file";
  input.type = "file";
  input.accept = ".xlsx,.xls,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet,application/vnd.ms-excel";
  input.setAttribute("aria-label", "選擇 Excel 工單");
  input.disabled = disabled;
  const jsonInput = document.createElement("input");
  jsonInput.className = "obn-file-input";
  jsonInput.id = "obn-workspace-json-file";
  jsonInput.type = "file";
  jsonInput.accept = ".json,application/json";
  jsonInput.setAttribute("aria-label", "選擇 JSON 暫存檔");
  jsonInput.disabled = disabled;

  const label = document.createElement("label");
  label.className = "obn-file-button";
  label.htmlFor = input.id;
  label.textContent = "選擇 Excel";
  label.setAttribute("aria-disabled", String(disabled));
  const jsonLabel = document.createElement("label");
  jsonLabel.className = "obn-file-button";
  jsonLabel.htmlFor = jsonInput.id;
  jsonLabel.textContent = "選擇 JSON";
  jsonLabel.setAttribute("aria-disabled", String(disabled));

  const status = document.createElement("p");
  status.className = "obn-control-status";
  status.setAttribute("aria-live", "polite");
  status.textContent = importStatus;

  input.addEventListener("change", () => {
    const [file] = input.files ?? [];
    if (file) onImportFile(file);
    input.value = "";
  });
  jsonInput.addEventListener("change", () => {
    const [file] = jsonInput.files ?? [];
    if (file) onImportJson(file);
    jsonInput.value = "";
  });

  section.append(input, jsonInput, label, jsonLabel, status);
  return { section, setStatus: (value) => { status.textContent = value; } };
}

function createExportSection({ onExport, exportStatus, exportBusy, disabled = false }) {
  const button = document.createElement("button");
  button.type = "button";
  button.className = "obn-primary-button";
  button.textContent = "下載完整專案";
  button.disabled = disabled || exportBusy;
  button.addEventListener("click", () => onExport());
  const status = document.createElement("p");
  status.className = "obn-control-status";
  status.setAttribute("aria-live", "polite");
  status.textContent = exportStatus;
  return {
    button,
    status,
    setStatus: (value) => { status.textContent = value; },
    setBusy: (busy) => { button.disabled = busy; button.textContent = busy ? "輸出中…" : "下載完整專案"; }
  };
}

function createResetSection(onReset) {
  const button = document.createElement("button");
  button.type = "button";
  button.className = "obn-danger-button";
  button.textContent = "重設工作區域";
  button.addEventListener("click", () => onReset());
  return button;
}

export function mountControls(
  container,
  {
    layout,
    state,
    productScaleLimit,
    hasProductComposition,
    onChange,
    onTextChange,
    onColorChange,
    onLogoModeChange,
    onEditProductComposition,
    onProductScaleChange,
    onCtaChange,
    onImportFile,
    onImportJson,
    importDisabled = false,
    importStatus = "尚未匯入檔案",
    onReset,
    onExport,
    exportDisabled = false,
    exportStatus = "",
    onExportBusyChange,
    banwordRules = null,
    banwordLoadError = null
  }
) {
  const root = document.createElement("div");
  root.className = "obn-controls-shell";
  const controls = document.createElement("div");
  controls.className = "obn-controls";
  const pickerGroups = new Map();

  const importControl = createImportSection({
    importStatus,
    onImportFile,
    onImportJson,
    disabled: Boolean(banwordLoadError) || importDisabled
  });
  const productImageControl = layout.productImage !== undefined
    ? createProductImageSection({
        layout,
        state,
        productScaleLimit,
        hasProductComposition,
        onEditProductComposition,
        onProductScaleChange
      })
    : null;
  const exportControl = createExportSection({
    onExport,
    exportStatus,
    exportBusy: false,
    disabled: Boolean(banwordLoadError) || exportDisabled
  });

  const logoControl = layout.logo !== undefined && layout.logo.fixedVariant === undefined
    ? createLogoModeField(state, onChange, onLogoModeChange) : null;
  const backgroundSection = createSection("02", "背景色");
  const backgroundField = layout.colorFields.find((field) => field.id === "background");
  if (backgroundField) {
    const backgroundPicker = createColorField(
      backgroundField,
      state,
      onChange,
      undefined,
      onColorChange,
      pickerGroups,
      { compact: true }
    );
    backgroundSection.querySelector(".obn-control-heading").append(backgroundPicker);
  }

  const logoSection = logoControl ? createSection("03", "Logo") : null;
  if (logoSection) logoSection.querySelector(".obn-control-heading").append(logoControl.fieldset);

  const textSection = createCollapsibleTextSection(
    layout.productImage !== undefined ? "05" : "04",
    "編輯文字＋顏色"
  );
  layout.textOrder.forEach((id) => {
    const field = layout.text[id];
    const row = document.createElement("div");
    row.className = "obn-text-color-row";
    const sharesSmallColor = id === "small2"
      && layout.textOrder.includes("small1")
      && field.colorKey === "small"
      && layout.text.small1.colorKey === "small";
    if (sharesSmallColor) row.classList.add("obn-shared-small2-row");
    row.append(createTextField(
      field,
      state,
      onChange,
      onTextChange,
      banwordRules,
      banwordLoadError
    ));
    const colorField = layout.colorFields.find((candidate) => candidate.id === field.colorKey);
    if (colorField && !sharesSmallColor) {
      row.append(createColorField(
        colorField,
        state,
        onChange,
        undefined,
        onColorChange,
        pickerGroups,
        { compact: true }
      ));
    }
    textSection.content.append(row);
  });

  controls.append(importControl.section);
  if (productImageControl) controls.append(productImageControl.section);
  controls.append(backgroundSection);
  if (logoSection) controls.append(logoSection);
  controls.append(textSection.section);
  if (layout.cta !== undefined) {
    const ctaSection = createCtaSection({ layout, state, onChange, onCtaChange });
    if (layout.productImage !== undefined) {
      ctaSection.querySelector(".obn-control-number").textContent = "06";
    }
    controls.append(ctaSection);
  }
  const footer = document.createElement("div");
  footer.className = "obn-controls-footer";
  const resetButton = createResetSection(onReset);
  footer.append(exportControl.button, resetButton, exportControl.status);
  root.append(controls, footer);
  // 區塊編號依實際顯示的 section 重新連續編號；隱藏區塊不會留下空號。
  controls.querySelectorAll(".obn-control-number").forEach((number, index) => {
    number.textContent = String(index + 1).padStart(2, "0");
  });
  container.replaceChildren(root);
  return {
    root,
    setImportStatus: importControl.setStatus,
    setExportStatus: exportControl.setStatus,
    setExportBusy: (busy) => {
      exportControl.setBusy(busy);
      if (typeof onExportBusyChange === "function") onExportBusyChange(busy);
    }
  };
}
