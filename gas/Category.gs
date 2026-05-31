/**
 * Blogger E-Commerce CMS - Category & Subcategory Controller
 * Built with Google Apps Script (V8 Engine)
 * 
 * Provides robust CRUD operations for handling categories and subcategories,
 * auto-generates SEO-friendly slugs, and ensures relationship cascade integrity.
 */

/**
 * Fetch all categories ordered by DisplayOrder
 */
function getCategories() {
  var data = getSheetData('categories');
  return data.sort(function(a, b) {
    return (Number(a.DisplayOrder) || 0) - (Number(b.DisplayOrder) || 0);
  });
}

/**
 * Fetch all subcategories ordered by DisplayOrder
 */
function getSubcategories() {
  var data = getSheetData('subcategories');
  return data.sort(function(a, b) {
    return (Number(a.DisplayOrder) || 0) - (Number(b.DisplayOrder) || 0);
  });
}

/**
 * Creates a new category with auto-slug generation
 */
function addCategory(categoryObj) {
  categoryObj.CategoryID = categoryObj.CategoryID || 'CAT-' + new Date().getTime();
  categoryObj.Slug = categoryObj.Slug || slugifyCategory(categoryObj.Name);
  categoryObj.DisplayOrder = Number(categoryObj.DisplayOrder) || 1;
  
  addSheetRow('categories', categoryObj);
  return { success: true, data: categoryObj };
}

/**
 * Updates an existing category
 */
function updateCategory(categoryId, categoryObj) {
  if (categoryObj.Name) {
    categoryObj.Slug = categoryObj.Slug || slugifyCategory(categoryObj.Name);
  }
  var ok = updateSheetRow('categories', 'CategoryID', categoryId, categoryObj);
  return { success: ok };
}

/**
 * Deletes a category and cascades deletion to all bound subcategories
 */
function deleteCategory(categoryId) {
  // Cascading deletion to subcategories
  var subcategories = getSubcategories();
  var countSubDeleted = 0;
  for (var i = 0; i < subcategories.length; i++) {
    if (subcategories[i].CategoryID === categoryId) {
      deleteSheetRow('subcategories', 'SubcategoryID', subcategories[i].SubcategoryID);
      countSubDeleted++;
    }
  }
  
  var ok = deleteSheetRow('categories', 'CategoryID', categoryId);
  return { success: ok, cascadingDeletedSubcategoriesCount: countSubDeleted };
}

/**
 * Creates a new subcategory with auto-slug generation
 */
function addSubcategory(subcatObj) {
  subcatObj.SubcategoryID = subcatObj.SubcategoryID || 'SCAT-' + new Date().getTime();
  subcatObj.Slug = subcatObj.Slug || slugifyCategory(subcatObj.Name);
  subcatObj.DisplayOrder = Number(subcatObj.DisplayOrder) || 1;
  
  addSheetRow('subcategories', subcatObj);
  return { success: true, data: subcatObj };
}

/**
 * Updates an existing subcategory
 */
function updateSubcategory(subcategoryId, subcatObj) {
  if (subcatObj.Name) {
    subcatObj.Slug = subcatObj.Slug || slugifyCategory(subcatObj.Name);
  }
  var ok = updateSheetRow('subcategories', 'SubcategoryID', subcategoryId, subcatObj);
  return { success: ok };
}

/**
 * Deletes a subcategory
 */
function deleteSubcategory(subcategoryId) {
  var ok = deleteSheetRow('subcategories', 'SubcategoryID', subcategoryId);
  return { success: ok };
}

/**
 * Helper to slugify text
 */
function slugifyCategory(text) {
  if (!text) return '';
  return text.toString().toLowerCase()
    .replace(/\s+/g, '-')           // Replace spaces with -
    .replace(/[^\w\-]+/g, '')       // Remove all non-word chars
    .replace(/\-\-+/g, '-')         // Replace multiple - with single -
    .replace(/^-+/, '')             // Trim - from start
    .replace(/-+$/, '');            // Trim - from end
}
