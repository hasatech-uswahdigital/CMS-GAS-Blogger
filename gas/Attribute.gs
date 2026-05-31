/**
 * Blogger E-Commerce CMS - Attribute & Attribute Value Controller
 * Built with Google Apps Script (V8 Engine)
 * 
 * Manages product metadata specifications like Size, Color, or Material,
 * mapping discrete values like [S, M, L, XL] or [Hitam, Putih, Merah] securely.
 */

/**
 * Fetch all attributes
 */
function getAttributes() {
  return getSheetData('attributes');
}

/**
 * Fetch all attribute values
 */
function getAttributeValues() {
  return getSheetData('attribute_values');
}

/**
 * Creates/appends an attribute
 */
function addAttribute(name) {
  var aid = 'ATTR-' + new Date().getTime();
  var attrObj = {
    AttributeID: aid,
    Name: name
  };
  addSheetRow('attributes', attrObj);
  return { success: true, data: attrObj };
}

/**
 * Deletes an attribute and cascades deletion to values
 */
function deleteAttribute(attributeId) {
  // Cascading values removal
  var values = getAttributeValues();
  var countValDeleted = 0;
  for (var i = 0; i < values.length; i++) {
    if (values[i].AttributeID === attributeId) {
      deleteSheetRow('attribute_values', 'ValueID', values[i].ValueID);
      countValDeleted++;
    }
  }
  
  var ok = deleteSheetRow('attributes', 'AttributeID', attributeId);
  return { success: ok, valuesCascadeDeleted: countValDeleted };
}

/**
 * Creates/appends a specific attribute value option
 */
function addAttributeValue(attributeId, valueName) {
  var vid = 'VAL-' + new Date().getTime();
  var valObj = {
    ValueID: vid,
    AttributeID: attributeId,
    ValueName: valueName
  };
  addSheetRow('attribute_values', valObj);
  return { success: true, data: valObj };
}

/**
 * Deletes a specific attribute value option
 */
function deleteAttributeValue(valueId) {
  var ok = deleteSheetRow('attribute_values', 'ValueID', valueId);
  return { success: ok };
}
