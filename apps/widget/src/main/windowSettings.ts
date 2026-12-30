import { app } from "electron";
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

/** 視窗偏好設定（跟待辦資料無關、也不需要加密），存在 userData 底下的一個小 JSON 檔。 */
interface WindowSettings {
  alwaysOnTop: boolean;
}

const DEFAULTS: WindowSettings = { alwaysOnTop: true };

function settingsFilePath(): string {
  return join(app.getPath("userData"), "window-settings.json");
}

export function loadWindowSettings(): WindowSettings {
  try {
    const parsed = JSON.parse(readFileSync(settingsFilePath(), "utf-8"));
    return { alwaysOnTop: typeof parsed?.alwaysOnTop === "boolean" ? parsed.alwaysOnTop : DEFAULTS.alwaysOnTop };
  } catch {
    // 第一次啟動還沒有檔案，或檔案損毀：用預設值
    return { ...DEFAULTS };
  }
}

export function saveWindowSettings(settings: WindowSettings): void {
  try {
    const dir = app.getPath("userData");
    if (!existsSync(dir)) mkdirSync(dir, { recursive: true });
    writeFileSync(settingsFilePath(), JSON.stringify(settings), "utf-8");
  } catch (error) {
    // 存不進去只影響下次啟動的預設狀態，不該讓這次的切換失敗
    console.error("無法儲存視窗設定", error);
  }
}
