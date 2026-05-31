/**
 * Blogger E-Commerce CMS - Orders, Carts, & WhatsApp Checkout Controller
 * Built with Google Apps Script (V8 Engine) - Sheets Persistence
 */

function getOrders() {
  try {
    return getSheetData('orders');
  } catch (err) {
    console.error('getOrders error: ', err.toString());
    return [];
  }
}

function getOrderItems(orderId) {
  try {
    var allItems = getSheetData('order_items');
    if (!orderId) return allItems;
    
    return allItems.filter(function(item) {
      return item.OrderID === orderId;
    });
  } catch (err) {
    console.error('getOrderItems error: ', err.toString());
    return [];
  }
}

function createOrderFromCheckout(checkoutObj, itemsList) {
  try {
    var orderId = checkoutObj.OrderID || 'ORD-' + Utilities.formatDate(new Date(), "GMT+7", "yyyyMMdd") + '-' + Math.floor(Math.random() * 900 + 100);
    
    checkoutObj.OrderID = orderId;
    checkoutObj.OrderStatus = checkoutObj.OrderStatus || 'pending';
    checkoutObj.CreatedAt = new Date().toISOString();
    
    // 1. Insert parent order row
    addSheetRow('orders', checkoutObj);
    
    // 2. Insert order items rows
    var totalAmount = 0;
    var totalWeight = 0;
    
    for (var i = 0; i < itemsList.length; i++) {
      var itemObj = itemsList[i];
      itemObj.OrderItemID = 'OITEM-' + orderId + '-' + i;
      itemObj.OrderID = orderId;
      itemObj.Subtotal = Number(itemObj.UnitPrice) * Number(itemObj.Qty);
      
      totalAmount += itemObj.Subtotal;
      totalWeight += (Number(itemObj.WeightPerUnit) || 0) * Number(itemObj.Qty);
      
      addSheetRow('order_items', itemObj);
      
      // Update inventory stock on spreadsheet in product_variants sheet
      decreaseVariantStock(itemObj.SKU, itemObj.Qty);
    }
    
    // 3. Clear customer active cart after checkout
    if (checkoutObj.CustomerID) {
      clearCustomerCartItems(checkoutObj.CustomerID);
      
      // Increment total spent on customers profile sheet
      adjustCustomerSpend(checkoutObj.CustomerID, totalAmount);
    }
    
    logAudit('CUSTOMER', 'order_create', 'Successfully initialized Order #' + orderId + ' with checkout.');
    return { success: true, orderID: orderId, totalAmount: totalAmount, totalWeight: totalWeight };
  } catch (err) {
    console.error('createOrderFromCheckout error: ', err.toString());
    return { success: false, error: err.toString() };
  }
}

function updateOrderStatus(orderId, nextStatus) {
  try {
    var ok = updateSheetRow('orders', 'OrderID', orderId, { OrderStatus: nextStatus });
    logAudit('ADMIN', 'order_status_update', 'Updated Order #' + orderId + ' to: ' + nextStatus);
    return { success: ok };
  } catch (err) {
    console.error('updateOrderStatus error: ', err.toString());
    return { success: false, error: err.toString() };
  }
}

/**
 * Cart Item helpers
 */
function getCartItemsByCustomer(customerId) {
  var data = getSheetData('cart_items');
  return data.filter(function(item) {
    return item.CustomerID === customerId;
  });
}

function addCartItem(cartItemObj) {
  cartItemObj.CartItemID = 'CART-' + new Date().getTime();
  addSheetRow('cart_items', cartItemObj);
  return { success: true, data: cartItemObj };
}

function clearCustomerCartItems(customerId) {
  var items = getCartItemsByCustomer(customerId);
  for (var i = 0; i < items.length; i++) {
    deleteSheetRow('cart_items', 'CartItemID', items[i].CartItemID);
  }
}

/**
 * Internal Inventory helper functions
 */
function decreaseVariantStock(sku, qty) {
  try {
    var variants = getSheetData('product_variants');
    for (var i = 0; i < variants.length; i++) {
      if (variants[i].SKU === sku) {
        var currentStock = Number(variants[i].Stock) || 0;
        var nextStock = Math.max(0, currentStock - Number(qty));
        updateSheetRow('product_variants', 'SKU', sku, { Stock: nextStock });
        break;
      }
    }
  } catch (err) {
    console.error('decreaseVariantStock exception: ', err.toString());
  }
}

function adjustCustomerSpend(customerId, amount) {
  try {
    var customers = getSheetData('customers');
    for (var i = 0; i < customers.length; i++) {
      if (customers[i].CustomerID === customerId) {
        var currentOrdersCount = Number(customers[i].TotalOrders) || 0;
        var currentSpend = Number(customers[i].TotalSpend) || 0;
        updateSheetRow('customers', 'CustomerID', customerId, {
          TotalOrders: currentOrdersCount + 1,
          TotalSpend: currentSpend + Number(amount)
        });
        break;
      }
    }
  } catch (err) {
    console.error('adjustCustomerSpend exception: ', err.toString());
  }
}
