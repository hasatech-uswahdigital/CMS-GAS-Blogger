/**
 * Blogger E-Commerce CMS - Customer Directory Controller
 * Built with Google Apps Script (V8 Engine) - Sheets Persistence
 */

function getCustomers() {
  try {
    var data = getSheetData('customers');
    return data.sort(function(a, b) {
      return new Date(b.JoinDate).getTime() - new Date(a.JoinDate).getTime();
    });
  } catch (err) {
    console.error('getCustomers error: ', err.toString());
    return [];
  }
}

function addCustomer(customerObj) {
  try {
    customerObj.CustomerID = customerObj.CustomerID || 'CUST-' + new Date().getTime();
    customerObj.JoinDate = customerObj.JoinDate || new Date().toISOString();
    customerObj.TotalOrders = Number(customerObj.TotalOrders) || 0;
    customerObj.TotalSpend = Number(customerObj.TotalSpend) || 0;
    
    addSheetRow('customers', customerObj);
    
    // Log the transaction
    logAudit('SYSTEM', 'customer_create', 'Successfully created custom profile: ' + customerObj.FullName);
    return { success: true, data: customerObj };
  } catch (err) {
    console.error('addCustomer error: ', err.toString());
    return { success: false, error: err.toString() };
  }
}

function updateCustomer(customerId, customerObj) {
  try {
    var ok = updateSheetRow('customers', 'CustomerID', customerId, customerObj);
    return { success: ok };
  } catch (err) {
    console.error('updateCustomer error: ', err.toString());
    return { success: false, error: err.toString() };
  }
}

function deleteCustomer(customerId) {
  try {
    // Delete customer
    var ok = deleteSheetRow('customers', 'CustomerID', customerId);
    
    // Clean up related customer cart items cascadingly
    var cartItems = getSheetData('cart_items');
    for (var i = 0; i < cartItems.length; i++) {
      if (cartItems[i].CustomerID === customerId) {
        deleteSheetRow('cart_items', 'CartItemID', cartItems[i].CartItemID);
      }
    }
    
    logAudit('SYSTEM', 'customer_delete', 'Deleted customer ID: ' + customerId);
    return { success: ok };
  } catch (err) {
    console.error('deleteCustomer error: ', err.toString());
    return { success: false, error: err.toString() };
  }
}
