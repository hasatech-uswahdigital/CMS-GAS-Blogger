/**
 * Blogger E-Commerce CMS - Google Auth & Identity Integration
 * Built with Google Apps Script (V8 Engine)
 * 
 * Verifies ID Tokens issued by Google Identity Services, processes login requests,
 * and handles secure bootstrapping of administrative access boundaries.
 */

/**
 * Validates Google ID token via Google Tokeninfo web API endpoint.
 * This is extremely secure, simple, and standard.
 * 
 * @param {string} idToken The JWT token supplied by Google Identity Services client-side callback.
 * @return {Object|null} Payload contents parsed from Google (contains email, name, etc.) or null on verification failure.
 */
function verifyGoogleIDToken(idToken) {
  if (!idToken || typeof idToken !== 'string') {
    return null;
  }
  
  try {
    var url = 'https://oauth2.googleapis.com/tokeninfo?id_token=' + encodeURIComponent(idToken);
    var response = UrlFetchApp.fetch(url, {
      muteHttpExceptions: true
    });
    
    var responseCode = response.getResponseCode();
    if (responseCode !== 200) {
      Logger.log('Google verification failed with status: ' + responseCode + ' and message: ' + response.getContentText());
      return null;
    }
    
    var jsonPayload = JSON.parse(response.getContentText());
    
    // Verify payload indicators
    if (jsonPayload.email_verified !== 'true' && jsonPayload.email_verified !== true) {
      Logger.log('Google login failed: Email is not Google Verified.');
      return null;
    }
    
    return {
      email: jsonPayload.email.toLowerCase().trim(),
      name: jsonPayload.name,
      picture: jsonPayload.picture,
      audience: jsonPayload.aud
    };
  } catch (err) {
    Logger.log('Server exception while validating Google Token: ' + err.toString());
    return null;
  }
}

/**
 * Processes Google Authentication Request.
 * Parses Google ID Token, verifies it, matches it with the Spreadsheet User Whitelist,
 * and outputs a session token if valid.
 * 
 * @param {string} idToken Google ID Token.
 * @return {Object} Authentication results (success, sessionToken, userInfo).
 */
function authenticateGoogleUser(idToken) {
  var googleUser = verifyGoogleIDToken(idToken);
  if (!googleUser) {
    return {
      success: false,
      message: 'Token Google tidak valid atau kedaluwarsa.'
    };
  }
  
  // Verify if user is whitelisted
  var whitelistedUser = checkUserWhitelist(googleUser.email);
  if (!whitelistedUser) {
    logAction(googleUser.email, 'LOGIN_REJECT', 'Login ditolak: Email tidak ada dalam daftar whitelist');
    return {
      success: false,
      message: 'Email anda (' + googleUser.email + ') belum terdaftar sebagai admin. Mohon hubungi Super Admin untuk menambahkan email anda.'
    };
  }
  
  // Create secure session token
  var sessionToken = createSession(whitelistedUser.Email, whitelistedUser.Role);
  
  // Update audit log
  logAction(whitelistedUser.Email, 'LOGIN_SUCCESS', 'Berhasil login melalui Google Identity Services');
  
  return {
    success: true,
    sessionToken: sessionToken,
    user: {
      email: whitelistedUser.Email,
      role: whitelistedUser.Role,
      name: googleUser.name,
      picture: googleUser.picture
    }
  };
}
