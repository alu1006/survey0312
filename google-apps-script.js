// ============================================================
// Google Apps Script - 問卷資料接收器
// ============================================================
// 使用方式：
// 1. 開啟 Google Sheets → 擴充功能 → Apps Script
// 2. 將此檔案內容全部貼入編輯器（取代預設內容）
// 3. 點選「部署 → 新增部署作業」
// 4. 類型選「網頁應用程式」
// 5. 「誰可以存取」選「所有人」
// 6. 點選「部署」，複製產生的網址
// 7. 將網址貼到 script.js 中的 GOOGLE_SHEETS_URL 變數
// ============================================================

/**
 * 處理 POST 請求，將資料寫入試算表
 */
function doPost(e) {
  try {
    var sheet = SpreadsheetApp.getActiveSpreadsheet().getActiveSheet();

    // 如果是第一列，自動建立標題
    if (sheet.getLastRow() === 0) {
      sheet.appendRow(['時間戳記', '姓名', '年齡範圍', '滿意度', '喜歡功能', '其他建議']);
    }

    var data = JSON.parse(e.postData.contents);

    // 寫入一列資料
    sheet.appendRow([
      new Date().toLocaleString('zh-TW', { timeZone: 'Asia/Taipei' }),
      data.name || '',
      data.age || '',
      data.rating || '',
      data.features || '',
      data.suggestions || ''
    ]);

    // 回傳成功訊息
    return ContentService
      .createTextOutput(JSON.stringify({ status: 'success', message: '資料已成功寫入' }))
      .setMimeType(ContentService.MimeType.JSON);

  } catch (error) {
    return ContentService
      .createTextOutput(JSON.stringify({ status: 'error', message: error.toString() }))
      .setMimeType(ContentService.MimeType.JSON);
  }
}

/**
 * 處理 GET 請求（測試用）
 */
function doGet(e) {
  return ContentService
    .createTextOutput(JSON.stringify({ status: 'ok', message: '問卷 API 正常運作中' }))
    .setMimeType(ContentService.MimeType.JSON);
}
