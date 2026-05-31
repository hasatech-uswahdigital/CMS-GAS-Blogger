/**
 * Blogger E-Commerce CMS - Audit Logs Foundation
 * Built with Google Apps Script (V8 Engine)
 * 
 * Implements historical event logging to record all structural
 * write, modifications, and authentication actions in the spreadsheets.
 */

/**
 * Creates defensive entries within the audit_logs spreadsheet.
 * 
 * @param {string} email Auth email responsible for action.
 * @param {string} action Category of event (e.g. 'LOGIN', 'MUTATION', 'DELETE').
 * @param {string} description Detail summary explaining the delta of changes.
 * @param {string} [ipAddress] Optional IP address captured.
 */
function logAction(email, action, description, ipAddress) {
  try {
    var timestamp = new Date().toISOString();
    var fixedEmail = email ? email.toLowerCase().trim() : 'SYSTEM';
    var ip = ipAddress || 'unknown';
    
    // Resolve user's current role if they exist on the sheet
    var role = 'guest';
    if (fixedEmail !== 'SYSTEM') {
      try {
        var users = getSheetData('users');
        for (var i = 0; i < users.length; i++) {
          if (users[i].Email.toLowerCase() === fixedEmail) {
            role = users[i].Role;
            break;
          }
        }
      } catch (err) {
        // Fallback to minimal role
      }
    } else {
      role = 'system_process';
    }
    
    var logItem = {
      Timestamp: timestamp,
      Email: fixedEmail,
      Role: role,
      Action: action,
      IPAddress: ip,
      Description: description
    };
    
    // Low-level write
    addSheetRow('audit_logs', logItem);
  } catch (err) {
    // Fail-safe print to console to prevent blocking main transactions
    console.error('Audit Log failed to write: ', err.toString());
  }
}
