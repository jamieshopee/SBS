// Apple - OM 正式整批輸出契約。
// 建議容量僅供文件與品質觀察；maxBytes 是正式容量上限。

const KB = 1024;
const MB = 1024 * KB;

export const OUTPUT_BY_LAYOUT_ID = Object.freeze({
  "01-ad2-bottomstory": Object.freeze({ fileName: "01_Ad2_Bottomstory.jpg", mimeType: "image/jpeg", format: "jpg", maxBytes: 400 * KB }),
  "02-pixnet-sidesticker-260x480": Object.freeze({ fileName: "02_pixnet_sidesticker_260x480.png", mimeType: "image/png", format: "png", maxBytes: 150 * KB }),
  "03-pixnet-sidesticker-672x560": Object.freeze({ fileName: "03_pixnet_sidesticker_672x560.jpg", mimeType: "image/jpeg", format: "jpg", maxBytes: 150 * KB }),
  "04-taboola-1067x600": Object.freeze({ fileName: "04_Taboola_1067x600.jpg", mimeType: "image/jpeg", format: "jpg", maxBytes: 5 * MB }),
  "05-taboola-1067x1067": Object.freeze({ fileName: "05_Taboola_1067x1067.jpg", mimeType: "image/jpeg", format: "jpg", maxBytes: 5 * MB }),
  "06-google-pmax-960x1200": Object.freeze({ fileName: "06_Google_Pmax_960x1200.jpg", mimeType: "image/jpeg", format: "jpg", maxBytes: 5 * MB }),
  "07-google-pmax-1200x628": Object.freeze({ fileName: "07_Google_Pmax_1200x628.jpg", mimeType: "image/jpeg", format: "jpg", maxBytes: 5 * MB }),
  "08-google-pmax-1200x1200": Object.freeze({ fileName: "08_Google_Pmax_1200x1200.jpg", mimeType: "image/jpeg", format: "jpg", maxBytes: 5 * MB }),
  "09-cpas-1080x1080": Object.freeze({ fileName: "09_CPAS_1080x1080.jpg", mimeType: "image/jpeg", format: "jpg", maxBytes: 300 * MB })
});

export function getOutputConfig(layoutId, workspaceOutputs = null) {
  const defaults = OUTPUT_BY_LAYOUT_ID[layoutId];
  if (!defaults) return null;
  const imported = workspaceOutputs?.[layoutId];
  if (!imported) return defaults;
  const importedName = String(imported.fileName || defaults.fileName);
  const baseName = importedName.replace(/\.(?:jpe?g|png)$/i, "");
  return Object.freeze({
    ...defaults,
    fileName: `${baseName}.${defaults.format}`,
    format: defaults.format,
    mimeType: defaults.mimeType
  });
}
