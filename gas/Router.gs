/**
 * Blogger E-Commerce CMS - HTTP Router (CORS Ready)
 * Built with Google Apps Script (V8 Engine)
 * 
 * Intercepts Web App GET and POST requests, abstracts JSON routing,
 * enforces session controls, and handles error boundaries safely.
 */

/**
 * Handles HTTP GET requests (Public and Protected Reads)
 * 
 * Supports routing parameters via: ?action=someAction
 */
function doGet(e) {
  var action = e.parameter.action;
  var token = e.parameter.token;
  
  // CORS configuration headers helper
  var headers = {
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type'
  };
  
  try {
    if (!action) {
      return jsonResponse({
        success: false,
        message: 'Aksi (action) tidak ditentukan di query parameter.'
      }, headers);
    }
    
    // PUBLIC GET ACTIONS
    if (action === 'get_store_settings') {
      var settings = getSheetData('settings');
      return jsonResponse({ success: true, data: settings }, headers);
    }
    
    if (action === 'get_public_products') {
      var products = getSheetData('products');
      var images = getSheetData('product_images');
      var variants = getSheetData('product_variants');
      var categories = getSheetData('categories');
      
      return jsonResponse({
        success: true,
        data: {
          products: products,
          images: images,
          variants: variants,
          categories: categories
        }
      }, headers);
    }
    
    // PROTECTED READ ACTIONS
    if (action === 'get_admin_data') {
      var session = validateSessionToken(token);
      if (!session) {
        return jsonResponse({ success: false, error: 'UNAUTHORIZED', message: 'Sesi login tidak sah atau kedaluwarsa.' }, headers);
      }
      
      // Super admin / admin or higher can read administrative data
      if (!isAuthorized(session.Role, 'editor')) {
        return jsonResponse({ success: false, error: 'FORBIDDEN', message: 'Tingkatan otorisasi anda tidak mencukupi.' }, headers);
      }
      
      // Fetch full configurations
      return jsonResponse({
        success: true,
        data: {
          users: getSheetData('users'),
          audit_logs: getSheetData('audit_logs'),
          settings: getSheetData('settings'),
          sessions: getSheetData('sessions')
        }
      }, headers);
    }
    
    // Default action fallback
    return jsonResponse({
      success: false,
      message: 'Aksi "' + action + '" tidak dikenali pada GET router.'
    }, headers);
    
  } catch (err) {
    return jsonResponse({
      success: false,
      error: 'SERVER_ERROR',
      message: err.toString()
    }, headers);
  }
}

/**
 * Handles HTTP POST requests (Login Verify & Mutation Controller)
 */
function doPost(e) {
  var headers = {
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type'
  };
  
  try {
    var rawData = e.postData.contents;
    var payload = JSON.parse(rawData);
    var action = payload.action;
    
    if (!action) {
      return jsonResponse({ success: false, message: 'Aksi (action) tidak ditemukan di payload POST.' }, headers);
    }
    
    // PUBLIC MUTATIONS (LOGIN)
    if (action === 'login') {
      var idToken = payload.idToken;
      var authResult = authenticateGoogleUser(idToken);
      return jsonResponse(authResult, headers);
    }
    
    // PUBLIC SUBMIT (e.g. contact form, or orders if user can submit direct)
    if (action === 'submit_contact') {
      var ip = e.parameter.ip || 'unknown';
      if (checkRateLimit('anonymous_contact', 'contact_submit')) {
        return jsonResponse({ success: false, message: 'Batas pengiriman pesan terlampaui. Silakan coba sesaat lagi.' }, headers);
      }
      
      var contactObj = {
        ContactID: 'CONT-' + new Date().getTime(),
        Name: sanitizeInput(payload.name),
        Email: sanitizeInput(payload.email),
        Subject: sanitizeInput(payload.subject),
        Message: sanitizeInput(payload.message),
        CreatedAt: new Date().toISOString()
      };
      
      addSheetRow('contacts', contactObj);
      logAction('ANONYMOUS', 'SUBMIT_CONTACT', 'Form kontak dikirim oleh: ' + contactObj.Email, ip);
      return jsonResponse({ success: true, message: 'Pesan berhasil terkirim!' }, headers);
    }
    
    // PROTECTED TRANSACTIONS (Requires valid CMS SessionToken)
    var sessionToken = payload.token;
    var session = validateSessionToken(sessionToken);
    
    if (!session) {
      return jsonResponse({ success: false, error: 'UNAUTHORIZED', message: 'Sesi login tidak sah atau kedaluwarsa.' }, headers);
    }
    
    // ----------------------------------------
    // HIGH PRIVILEGEMENT SECURE TRANSACTIONS
    // ----------------------------------------
    
    // SETUP DATABASE ENDPOINT
    if (action === 'run_setup_database') {
      if (!isAuthorized(session.Role, 'super_admin')) {
        return jsonResponse({ success: false, error: 'FORBIDDEN', message: 'Hanya Super Admin yang berhak melakukan inisialisasi database.' }, headers);
      }
      
      var setupResults = setupDatabase();
      logAction(session.Email, 'DB_SETUP', 'Berhasil memperbarui / membuat seluruh skema sheet database');
      return jsonResponse({ success: true, data: setupResults }, headers);
    }
    
    // MANAGE USER WHITELIST
    if (action === 'manage_users') {
      if (!isAuthorized(session.Role, 'super_admin')) {
        return jsonResponse({ success: false, error: 'FORBIDDEN', message: 'Hanya Super Admin yang berhak mengelola user.' }, headers);
      }
      
      var subAction = payload.subAction; // 'create', 'update', 'delete'
      var email = payload.email ? payload.email.toLowerCase().trim() : '';
      
      if (!isValidEmail(email)) {
        return jsonResponse({ success: false, message: 'Format email tidak valid.' }, headers);
      }
      
      if (subAction === 'create') {
        // Check duplication
        var existingUsers = getSheetData('users');
        for (var u = 0; u < existingUsers.length; u++) {
          if (existingUsers[u].Email.toLowerCase() === email) {
            return jsonResponse({ success: false, message: 'User sudah terdaftar.' }, headers);
          }
        }
        
        var newUser = {
          Email: email,
          Role: payload.role || 'editor',
          Status: 'active',
          CreatedAt: new Date().toISOString()
        };
        addSheetRow('users', newUser);
        logAction(session.Email, 'ADD_USER', 'Berhasil menambahkan user whitelist baru: ' + email + ' (' + newUser.Role + ')');
        return jsonResponse({ success: true, message: 'User berhasil ditambahkan!' }, headers);
      }
      
      if (subAction === 'update') {
        var updatePayload = {};
        if (payload.role) updatePayload.Role = payload.role;
        if (payload.status) updatePayload.Status = payload.status;
        
        var updOk = updateSheetRow('users', 'Email', email, updatePayload);
        if (updOk) {
          logAction(session.Email, 'UPDATE_USER', 'Memperbarui data user: ' + email + ' menjadi ' + JSON.stringify(updatePayload));
          return jsonResponse({ success: true, message: 'User berhasil diperbarui.' }, headers);
        }
        return jsonResponse({ success: false, message: 'User tidak ditemukan.' }, headers);
      }
      
      if (subAction === 'delete') {
        if (email === session.Email) {
          return jsonResponse({ success: false, message: 'Anda tidak dapat menghapus akun anda sendiri.' }, headers);
        }
        var delOk = deleteSheetRow('users', 'Email', email);
        if (delOk) {
          logAction(session.Email, 'DELETE_USER', 'Menghapus user whitelist: ' + email);
          return jsonResponse({ success: true, message: 'User berhasil dihapus.' }, headers);
        }
        return jsonResponse({ success: false, message: 'User tidak ditemukan.' }, headers);
      }
    }
    
    // UPDATE SETTINGS
    if (action === 'update_store_setting') {
      if (!isAuthorized(session.Role, 'admin')) {
        return jsonResponse({ success: false, error: 'FORBIDDEN', message: 'Akses ditolak.' }, headers);
      }
      
      var settingKey = payload.key;
      var settingVal = payload.value;
      
      var setOk = updateSheetRow('settings', 'Key', settingKey, { Value: settingVal });
      if (setOk) {
        logAction(session.Email, 'UPDATE_SETTING', 'Memperbarui konfigurasi "' + settingKey + '" menjadi "' + settingVal + '"');
        return jsonResponse({ success: true, message: 'Konfigurasi diperbarui.' }, headers);
      }
      return jsonResponse({ success: false, message: 'Konfigurasi tidak ditemukan.' }, headers);
    }
    
    // LOGOUT
    if (action === 'logout') {
      destroySession(sessionToken);
      logAction(session.Email, 'LOGOUT', 'User berhasil keluar dari sistem');
      return jsonResponse({ success: true, message: 'Berhasil keluar.' }, headers);
    }
    
    return jsonResponse({
      success: false,
      message: 'Aksi "' + action + '" tidak dikenali pada POST router.'
    }, headers);
    
  } catch (err) {
    return jsonResponse({
      success: false,
      error: 'SERVER_ERROR',
      message: err.toString()
    }, headers);
  }
}

/**
 * Helper to build custom JSON CORS Responses
 */
function jsonResponse(data, headers) {
  var output = ContentService.createTextOutput(JSON.stringify(data));
  output.setMimeType(ContentService.MimeType.JSON);
  return output;
}

/**
 * Handle HTTP OPTIONS (Preflight verification requests)
 */
function doOptions(e) {
  var output = ContentService.createTextOutput();
  output.setMimeType(ContentService.MimeType.TEXT);
  return output;
}
