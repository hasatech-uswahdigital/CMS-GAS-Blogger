/**
 * Blogger E-Commerce CMS - Database & Schema Management
 * Built with Google Apps Script (V8 Engine)
 * 
 * This file handles Spreadsheet instance resolution, schema definitions,
 * database setup, and secure transaction abstraction for Google Sheets.
 */

// Global list of schemas for Hasa Store
var SHEET_SCHEMAS = {
  settings: ['Key', 'Value', 'Description'],
  users: ['Email', 'Role', 'Status', 'CreatedAt'],
  sessions: ['SessionToken', 'Email', 'Role', 'ExpiresAt', 'CreatedAt'],
  audit_logs: ['Timestamp', 'Email', 'Role', 'Action', 'IPAddress', 'Description'],
  
  categories: ['CategoryID', 'Name', 'Slug', 'Description', 'ImageURL', 'DisplayOrder'],
  subcategories: ['SubcategoryID', 'CategoryID', 'Name', 'Slug', 'Description', 'DisplayOrder'],
  
  products: ['ProductID', 'Name', 'Slug', 'CategoryID', 'SubcategoryID', 'Description', 'Weight', 'Status', 'CreatedAt', 'UpdatedAt'],
  product_images: ['ImageID', 'ProductID', 'ImageURL', 'DisplayOrder'],
  
  attributes: ['AttributeID', 'Name'],
  attribute_values: ['ValueID', 'AttributeID', 'ValueName'],
  
  product_variants: ['SKU', 'ProductID', 'VariantCombination', 'Price', 'PriceStrike', 'Stock', 'Weight', 'Status'],
  
  customers: ['CustomerID', 'Name', 'Email', 'Phone', 'Address', 'CreatedAt'],
  carts: ['CartID', 'CustomerID', 'CreatedAt', 'UpdatedAt'],
  cart_items: ['CartItemID', 'CartID', 'ProductID', 'SKU', 'Quantity', 'Price', 'AddedAt'],
  
  orders: ['OrderID', 'CustomerName', 'CustomerPhone', 'CustomerAddress', 'PaymentMethod', 'TotalAmount', 'Status', 'CreatedAt'],
  order_items: ['OrderItemID', 'OrderID', 'ProductID', 'ProductName', 'SKU', 'VariantCombination', 'Quantity', 'Price', 'TotalPrice'],
  
  banners: ['BannerID', 'Title', 'ImageURL', 'LinkURL', 'DisplayOrder', 'Status'],
  menus: ['MenuID', 'Label', 'URL', 'ParentID', 'DisplayOrder'],
  pages: ['PageID', 'Title', 'Slug', 'Content', 'Status', 'CreatedAt'],
  posts: ['PostID', 'Title', 'Slug', 'Body', 'Summary', 'ImageURL', 'Author', 'Status', 'CreatedAt'],
  testimonials: ['TestimonialID', 'Name', 'ReviewText', 'Rating', 'ImageURL', 'Status'],
  contacts: ['ContactID', 'Name', 'Email', 'Subject', 'Message', 'CreatedAt']
};

/**
 * Resolves the Google Spreadsheet bound to this GAS script or uses a custom ID.
 * @return {Spreadsheet} Spreadsheet instance.
 */
function getSpreadsheetInstance() {
  try {
    var ss = SpreadsheetApp.getActiveSpreadsheet();
    if (ss) {
      return ss;
    }
  } catch (err) {
    // Fallback to UserProperties if running as standalone Web App
  }
  
  var props = PropertiesService.getScriptProperties();
  var customId = props.getProperty('SPREADSHEET_ID');
  if (customId) {
    return SpreadsheetApp.openById(customId);
  }
  
  throw new Error('Spreadsheet Instance not found. Please bind this script to a Google Sheet or provide SPREADSHEET_ID in Script Properties.');
}

/**
 * Initializes and setups the Spreadsheet structure, creating all sheets and headers.
 * Safe to run multiple times; it will only add missing sheets without wiping existing data.
 * 
 * @return {Object} Status of the setup procedure.
 */
function setupDatabase() {
  var ss = getSpreadsheetInstance();
  var summary = {
    created: [],
    existing: [],
    errors: []
  };
  
  var sheetKeys = Object.keys(SHEET_SCHEMAS);
  
  for (var i = 0; i < sheetKeys.length; i++) {
    var sheetName = sheetKeys[i];
    var expectedHeaders = SHEET_SCHEMAS[sheetName];
    
    try {
      var sheet = ss.getSheetByName(sheetName);
      if (!sheet) {
        // Create new sheet
        sheet = ss.insertSheet(sheetName);
        // Format first row as header text
        sheet.appendRow(expectedHeaders);
        
        // Apply visual styling to header row (Modern SaaS Look)
        var range = sheet.getRange(1, 1, 1, expectedHeaders.length);
        range.setBackground('#1E293B'); // slate-800
        range.setFontColor('#FFFFFF');
        range.setFontWeight('bold');
        range.setFontFamily('Inter');
        range.setHorizontalAlignment('left');
        sheet.setFrozenRows(1);
        
        summary.created.push(sheetName);
      } else {
        // Enforce column headers integrity
        var actualHeaders = [];
        if (sheet.getLastColumn() > 0) {
          actualHeaders = sheet.getRange(1, 1, 1, sheet.getLastColumn()).getValues()[0];
        }
        
        // Ensure all expected headers are present, append if missing
        var missingHeaders = [];
        for (var h = 0; h < expectedHeaders.length; h++) {
          var expected = expectedHeaders[h];
          if (actualHeaders.indexOf(expected) === -1) {
            missingHeaders.push(expected);
          }
        }
        
        if (missingHeaders.length > 0) {
          var startCol = Math.max(1, sheet.getLastColumn() + 1);
          var headerRange = sheet.getRange(1, startCol, 1, missingHeaders.length);
          headerRange.setValues([missingHeaders]);
          headerRange.setBackground('#334155'); // slate-700
          headerRange.setFontColor('#FFFFFF');
          headerRange.setFontWeight('bold');
        }
        
        summary.existing.push(sheetName);
      }
    } catch (err) {
      summary.errors.push({
        sheetName: sheetName,
        message: err.toString()
      });
    }
  }
  
  // Seed default settings and system user if empty
  seedDefaultSettings(ss);
  
  return summary;
}

/**
 * Seed initial administrative configs if they do not exist
 */
function seedDefaultSettings(ss) {
  var sheet = ss.getSheetByName('settings');
  if (sheet && sheet.getLastRow() <= 1) {
    var defaults = [
      ['store_name', 'Hasa Store', 'Nama toko e-commerce'],
      ['tagline', 'E-Commerce Modern Berbasis Blogger!', 'Slogan utama toko'],
      ['logo_url', '', 'URL logo utama'],
      ['primary_color', '#2563EB', 'Warna primer tema (Hex)'],
      ['secondary_color', '#4F46E5', 'Warna sekunder tema (Hex)'],
      ['whatsapp_number', '628123456789', 'Nomor WhatsApp admin untuk checkout'],
      ['allow_bank_transfer', 'true', 'Menerima pembayaran transfer bank'],
      ['allow_qris', 'true', 'Menerima pembayaran QRIS'],
      ['allow_cash', 'true', 'Menerima pembayaran Cash on Delivery'],
      ['allow_ewallet', 'true', 'Menerima pembayaran e-wallet']
    ];
    for (var i = 0; i < defaults.length; i++) {
      sheet.appendRow(defaults[i]);
    }
  }
}

/**
 * Read data from a Sheet as JavaScript Object (list of dictionaries mapped by headers)
 */
function getSheetData(sheetName) {
  var ss = getSpreadsheetInstance();
  var sheet = ss.getSheetByName(sheetName);
  if (!sheet) {
    throw new Error('Sheet "' + sheetName + '" does not exist.');
  }
  
  var lastRow = sheet.getLastRow();
  var lastCol = sheet.getLastColumn();
  if (lastRow <= 1) {
    return [];
  }
  
  var headers = sheet.getRange(1, 1, 1, lastCol).getValues()[0];
  var rows = sheet.getRange(2, 1, lastRow - 1, lastCol).getValues();
  
  var results = [];
  for (var r = 0; r < rows.length; r++) {
    var item = {};
    for (var c = 0; c < headers.length; c++) {
      item[headers[c]] = rows[r][c];
    }
    results.push(item);
  }
  return results;
}

/**
 * Add a dynamic row to a specified Sheet matching column schemas.
 */
function addSheetRow(sheetName, dataObj) {
  var ss = getSpreadsheetInstance();
  var sheet = ss.getSheetByName(sheetName);
  if (!sheet) {
    throw new Error('Sheet "' + sheetName + '" does not exist.');
  }
  
  var headers = sheet.getRange(1, 1, 1, sheet.getLastColumn()).getValues()[0];
  var newRow = [];
  
  for (var i = 0; i < headers.length; i++) {
    var colName = headers[i];
    newRow.push(dataObj[colName] !== undefined ? dataObj[colName] : '');
  }
  
  sheet.appendRow(newRow);
  return true;
}

/**
 * Securely updates a specific row matching an ID identifier.
 */
function updateSheetRow(sheetName, idColumnName, idValue, updateDataObj) {
  var ss = getSpreadsheetInstance();
  var sheet = ss.getSheetByName(sheetName);
  if (!sheet) return false;
  
  var lastRow = sheet.getLastRow();
  var lastCol = sheet.getLastColumn();
  if (lastRow <= 1) return false;
  
  var headers = sheet.getRange(1, 1, 1, lastCol).getValues()[0];
  var idColIdx = headers.indexOf(idColumnName);
  if (idColIdx === -1) {
    throw new Error('Identifier Column "' + idColumnName + '" not found in sheet ' + sheetName);
  }
  
  var idColValues = sheet.getRange(2, idColIdx + 1, lastRow - 1, 1).getValues();
  var targetRowIdx = -1;
  
  for (var i = 0; i < idColValues.length; i++) {
    if (String(idColValues[i][0]) === String(idValue)) {
      targetRowIdx = i + 2; // Offset header and zero-index
      break;
    }
  }
  
  if (targetRowIdx === -1) {
    return false; // Row not found
  }
  
  // Update targets
  for (var key in updateDataObj) {
    var colIdx = headers.indexOf(key);
    if (colIdx !== -1) {
      sheet.getRange(targetRowIdx, colIdx + 1).setValue(updateDataObj[key]);
    }
  }
  
  return true;
}

/**
 * Securely deletes a specific row matching an ID identifier.
 */
function deleteSheetRow(sheetName, idColumnName, idValue) {
  var ss = getSpreadsheetInstance();
  var sheet = ss.getSheetByName(sheetName);
  if (!sheet) return false;
  
  var lastRow = sheet.getLastRow();
  var lastCol = sheet.getLastColumn();
  if (lastRow <= 1) return false;
  
  var headers = sheet.getRange(1, 1, 1, lastCol).getValues()[0];
  var idColIdx = headers.indexOf(idColumnName);
  if (idColIdx === -1) return false;
  
  var idColValues = sheet.getRange(2, idColIdx + 1, lastRow - 1, 1).getValues();
  for (var i = 0; i < idColValues.length; i++) {
    if (String(idColValues[i][0]) === String(idValue)) {
      sheet.deleteRow(i + 2); // Correct offset
      return true;
    }
  }
  
  return false;
}
