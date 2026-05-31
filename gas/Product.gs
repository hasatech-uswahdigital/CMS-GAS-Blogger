/**
 * Blogger E-Commerce CMS - Product Core Controller
 * Built with Google Apps Script (V8 Engine)
 * 
 * Manages product information, handles multi-image mappings in product_images,
 * and maintains data consistency during insertions, updates or full deletions.
 */

/**
 * Fetch all products
 */
function getProducts() {
  return getSheetData('products');
}

/**
 * Fetch all product images (slide gallery)
 */
function getProductImages() {
  return getSheetData('product_images');
}

/**
 * Creates a new product and associates optional initial image URLs gallery
 */
function addProduct(productObj, imageURLs) {
  var pid = 'PROD-' + new Date().getTime();
  productObj.ProductID = pid;
  productObj.Slug = productObj.Slug || slugifyProduct(productObj.Name);
  productObj.Weight = Number(productObj.Weight) || 0;
  productObj.Status = productObj.Status || 'published';
  productObj.CreatedAt = new Date().toISOString();
  productObj.UpdatedAt = new Date().toISOString();
  
  // Save product row
  addSheetRow('products', productObj);
  
  // Save image items if provided
  if (imageURLs && Array.isArray(imageURLs)) {
    for (var i = 0; i < imageURLs.length; i++) {
      if (imageURLs[i] && imageURLs[i].trim() !== '') {
        var imgObj = {
          ImageID: 'IMG-' + pid + '-' + i,
          ProductID: pid,
          ImageURL: imageURLs[i].trim(),
          DisplayOrder: i + 1
        };
        addSheetRow('product_images', imgObj);
      }
    }
  }
  
  return { success: true, productID: pid };
}

/**
 * Updates an existing product details
 */
function updateProduct(productId, productObj) {
  productObj.UpdatedAt = new Date().toISOString();
  if (productObj.Name) {
    productObj.Slug = productObj.Slug || slugifyProduct(productObj.Name);
  }
  if (productObj.Weight !== undefined) {
    productObj.Weight = Number(productObj.Weight) || 0;
  }
  
  var ok = updateSheetRow('products', 'ProductID', productId, productObj);
  return { success: ok };
}

/**
 * Deletes a product along with all associated photos, and cascading to variant items
 */
function deleteProduct(productId) {
  // 1. Delete associated images
  var images = getProductImages();
  for (var i = 0; i < images.length; i++) {
    if (images[i].ProductID === productId) {
      deleteSheetRow('product_images', 'ImageID', images[i].ImageID);
    }
  }
  
  // 2. Delete associated variants
  if (typeof getProductVariants === 'function') {
    var variants = getProductVariants();
    for (var j = 0; j < variants.length; j++) {
      if (variants[j].ProductID === productId) {
        deleteSheetRow('product_variants', 'SKU', variants[j].SKU);
      }
    }
  }
  
  // 3. Delete from main product list
  var ok = deleteSheetRow('products', 'ProductID', productId);
  
  return { success: ok };
}

/**
 * Update multi-image list for a specific product
 */
function updateProductImages(productId, imageURLs) {
  // Clear existing images of this product
  var images = getProductImages();
  for (var i = 0; i < images.length; i++) {
    if (images[i].ProductID === productId) {
      deleteSheetRow('product_images', 'ImageID', images[i].ImageID);
    }
  }
  
  // Add new image listings
  if (imageURLs && Array.isArray(imageURLs)) {
    for (var j = 0; j < imageURLs.length; j++) {
      if (imageURLs[j] && imageURLs[j].trim() !== '') {
        var imgObj = {
          ImageID: 'IMG-' + productId + '-' + j + '-' + Math.floor(Math.random() * 1000),
          ProductID: productId,
          ImageURL: imageURLs[j].trim(),
          DisplayOrder: j + 1
        };
        addSheetRow('product_images', imgObj);
      }
    }
  }
  return { success: true };
}

/**
 * Helper to slugify product names
 */
function slugifyProduct(text) {
  if (!text) return '';
  return text.toString().toLowerCase()
    .replace(/\s+/g, '-')
    .replace(/[^\w\-]+/g, '')
    .replace(/\-\-+/g, '-')
    .replace(/^-+/, '')
    .replace(/-+$/, '');
}
