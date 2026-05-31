/**
 * Blogger E-Commerce CMS - Product Variant Combinations Controller
 * Built with Google Apps Script (V8 Engine)
 * 
 * Generates and saves variant combinations for products. This is the core
 * SKU matrix engine which calculates SKU strings, stock values, and prices.
 */

/**
 * Fetch all registered product variants combined
 */
function getProductVariants() {
  return getSheetData('product_variants');
}

/**
 * Batch saves or replaces standard variants for a specific ProductID
 * 
 * @param {string} productId ID of the target product
 * @param {Array<Object>} variantsList Elements representing product_variants schema rows
 */
function saveProductVariants(productId, variantsList) {
  if (!productId) return { success: false, message: 'ProductID required.' };
  
  // 1. Delete all existing variants of this product to overwrite/rebuild matrix safely
  var currentVariants = getProductVariants();
  for (var i = 0; i < currentVariants.length; i++) {
    if (currentVariants[i].ProductID === productId) {
      deleteSheetRow('product_variants', 'SKU', currentVariants[i].SKU);
    }
  }
  
  // 2. Append all new combinations
  var successCount = 0;
  if (variantsList && Array.isArray(variantsList)) {
    for (var j = 0; j < variantsList.length; j++) {
      var variant = variantsList[j];
      var newVarObj = {
        SKU: variant.SKU || ('SKU-' + productId + '-' + new Date().getTime() + '-' + j),
        ProductID: productId,
        VariantCombination: variant.VariantCombination,
        Price: Number(variant.Price) || 0,
        PriceStrike: variant.PriceStrike ? Number(variant.PriceStrike) : '',
        Stock: Number(variant.Stock) || 0,
        Weight: Number(variant.Weight) || 0,
        Status: variant.Status || 'active'
      };
      addSheetRow('product_variants', newVarObj);
      successCount++;
    }
  }
  
  return { success: true, countSaved: successCount };
}

/**
 * Single update model to adjust individual Variant Stock or Price
 */
function updateSingleVariant(sku, updateObj) {
  var ok = updateSheetRow('product_variants', 'SKU', sku, updateObj);
  return { success: ok };
}

/**
 * Deletes a single Variant Combination SKU
 */
function deleteSingleVariant(sku) {
  var ok = deleteSheetRow('product_variants', 'SKU', sku);
  return { success: ok };
}
