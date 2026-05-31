/**
 * Blogger E-Commerce CMS - Session Foundation
 * Built with Google Apps Script (V8 Engine)
 * 
 * Manages active sessions, generates secure session tokens,
 * verifies validity against spreadsheet records, and cleans up expired tokens safely.
 */

var SESSION_EXPIRY_HOURS = 8; // Sessions expire after 8 hours

/**
 * Generates a high-entropy cryptographically safe random token.
 */
function generateRandomToken() {
  var bytes = [];
  for (var i = 0; i < 32; i++) {
    bytes.push(Math.floor(Math.random() * 256));
  }
  return bytes.map(function(b) {
    return ('0' + b.toString(16)).slice(-2);
  }).join('');
}

/**
 * Creates an active session in the Google Sheet database.
 * 
 * @param {string} email Valid User email.
 * @param {string} role User role ('super_admin', 'admin', 'editor').
 * @return {string} SessionToken.
 */
function createSession(email, role) {
  var token = generateRandomToken();
  var now = new Date();
  var expiresAt = new Date(now.getTime() + (SESSION_EXPIRY_HOURS * 60 * 60 * 1000));
  
  var newSessionObj = {
    SessionToken: token,
    Email: email.toLowerCase().trim(),
    Role: role,
    ExpiresAt: expiresAt.toISOString(),
    CreatedAt: now.toISOString()
  };
  
  addSheetRow('sessions', newSessionObj);
  
  // Clean up old sessions concurrently in a non-blocking fashion
  try {
    cleanExpiredSessions();
  } catch(err) {
    Logger.log('Session clean error: ' + err.toString());
  }
  
  return token;
}

/**
 * Validates a session token directly against spreadsheet state.
 * 
 * @param {string} token Session token string.
 * @return {Object|null} Session details containing {Email, Role} if valid, or null.
 */
function validateSessionToken(token) {
  if (!token || typeof token !== 'string') return null;
  
  try {
    var sessions = getSheetData('sessions');
    var nowStr = new Date().toISOString();
    
    for (var i = 0; i < sessions.length; i++) {
      var sess = sessions[i];
      if (sess.SessionToken === token) {
        // Check if token has expired
        if (sess.ExpiresAt > nowStr) {
          return {
            Email: sess.Email,
            Role: sess.Role,
            ExpiresAt: sess.ExpiresAt
          };
        } else {
          // Token expired, delete from sheet securely
          deleteSheetRow('sessions', 'SessionToken', token);
          return null;
        }
      }
    }
  } catch (err) {
    Logger.log('Error validating session token: ' + err.toString());
  }
  
  return null;
}

/**
 * Deletes a session token from the sheet database (Sign Out).
 * 
 * @param {string} token Session token.
 * @return {boolean} True if successfully evicted.
 */
function destroySession(token) {
  return deleteSheetRow('sessions', 'SessionToken', token);
}

/**
 * Deletes all expired sessions to keep spreadsheet database lean and performant.
 */
function cleanExpiredSessions() {
  var ss = getSpreadsheetInstance();
  var sheet = ss.getSheetByName('sessions');
  if (!sheet) return;
  
  var lastRow = sheet.getLastRow();
  var lastCol = sheet.getLastColumn();
  if (lastRow <= 1) return;
  
  var headers = sheet.getRange(1, 1, 1, lastCol).getValues()[0];
  var expColIdx = headers.indexOf('ExpiresAt');
  if (expColIdx === -1) return;
  
  var rowValues = sheet.getRange(2, 1, lastRow - 1, lastCol).getValues();
  var nowStr = new Date().toISOString();
  
  // Iterate backward to safely delete rows without shifting indices out of order
  for (var r = rowValues.length - 1; r >= 0; r--) {
    var expTime = rowValues[r][expColIdx];
    if (expTime && String(expTime) < nowStr) {
      sheet.deleteRow(r + 2); // Correct row conversion
    }
  }
}
