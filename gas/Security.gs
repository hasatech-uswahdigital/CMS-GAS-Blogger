/**
 * Blogger E-Commerce CMS - Security Foundation
 * Built with Google Apps Script (V8 Engine)
 * 
 * Implements RBAC (Role-Based Access Control), input validation,
 * output sanitization, CSRF guard rails, and API rate limiting.
 */

var ROLE_LEVELS = {
  'super_admin': 3,
  'admin': 2,
  'editor': 1
};

/**
 * Validates whether an email format is structurally correct.
 */
function isValidEmail(email) {
  if (!email || typeof email !== 'string') return false;
  var emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email.trim());
}

/**
 * Sanitizes input text to prevent XSS (Cross-Site Scripting).
 * Converts HTML symbols to matching string safe entities.
 */
function sanitizeInput(text) {
  if (text === null || text === undefined) return '';
  if (typeof text !== 'string') {
    text = String(text);
  }
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#x27;')
    .replace(/\//g, '&#x2F;');
}

/**
 * Validates if the email exists in the users table and is "active".
 * @param {string} email User email to verify.
 * @return {Object|null} User data object if whitelisted, otherwise null.
 */
function checkUserWhitelist(email) {
  if (!isValidEmail(email)) return null;
  
  try {
    var users = getSheetData('users');
    
    // Auto-bootstrap: If the user list is completely empty, whitelist the very first user
    // who logs in as a 'super_admin' so they can operate the app.
    if (users.length === 0) {
      var initialUser = {
        Email: email.toLowerCase().trim(),
        Role: 'super_admin',
        Status: 'active',
        CreatedAt: new Date().toISOString()
      };
      addSheetRow('users', initialUser);
      logAction(initialUser.Email, 'BOOTSTRAP', 'Sistem pertama kali di-bootstrap dengan super_admin baru');
      return initialUser;
    }
    
    for (var i = 0; i < users.length; i++) {
      if (users[i].Email.toLowerCase() === email.toLowerCase().trim()) {
        if (users[i].Status === 'active') {
          return users[i];
        }
      }
    }
  } catch (err) {
    Logger.log('Error verifying whitelist: ' + err.toString());
  }
  
  return null;
}

/**
 * RBAC authorization gate. Checks if the user's role is sufficient.
 * 
 * @param {string} userRole Role of the current session.
 * @param {string} requiredRole Minimal role required to edit or read.
 * @return {boolean} True if authorized, otherwise false.
 */
function isAuthorized(userRole, requiredRole) {
  var userVal = ROLE_LEVELS[userRole] || 0;
  var reqVal = ROLE_LEVELS[requiredRole] || 1;
  return userVal >= reqVal;
}

/**
 * Basic rate limit check based on user properties cache.
 * Restricts excessive API requests to protect spreadsheet transaction limits.
 * 
 * @param {string} key Identifier (e.g. email or client IP)
 * @param {string} scope Action scope
 * @return {boolean} True if rate limited, otherwise false.
 */
function checkRateLimit(key, scope) {
  var cache = CacheService.getUserCache();
  if (!cache) return false; // Fail safe if caches are broken
  
  var limitKey = 'rl_' + scope + '_' + key.replace(/[^a-zA-Z0-9]/g, '');
  var countStr = cache.get(limitKey);
  
  if (countStr) {
    var count = parseInt(countStr, 10);
    if (count > 50) { // Limit to 50 write requests per 1-minute window
      return true;
    }
    cache.put(limitKey, String(count + 1), 60); // Reset after 60s
  } else {
    cache.put(limitKey, '1', 60);
  }
  
  return false;
}
