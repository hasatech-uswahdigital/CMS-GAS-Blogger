import React, { useState, useMemo, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import * as XLSX from 'xlsx';
import { 
  FolderTree, 
  Layers, 
  ShoppingBag, 
  Image as ImageIcon, 
  SlidersHorizontal, 
  CircleDot, 
  GitBranch, 
  Plus, 
  Trash2, 
  Edit, 
  Save, 
  Search, 
  ImagePlus, 
  Sparkles, 
  CheckCircle2, 
  ChevronRight, 
  ChevronLeft,
  Info, 
  Check, 
  X, 
  RefreshCw, 
  ArrowRight,
  Eye,
  Settings,
  HelpCircle,
  FileSpreadsheet,
  Download,
  Upload,
  FileText,
  Copy,
  List,
  LayoutGrid,
  AlertTriangle
} from 'lucide-react';

// Interfaces mapping the Spreadsheet Models
interface Category {
  CategoryID: string;
  Name: string;
  Slug: string;
  Description: string;
  ImageURL: string;
  DisplayOrder: number;
}

interface Subcategory {
  SubcategoryID: string;
  CategoryID: string;
  Name: string;
  Slug: string;
  Description: string;
  DisplayOrder: number;
}

interface Product {
  ProductID: string;
  Name: string;
  Slug: string;
  CategoryID: string;
  SubcategoryID: string;
  Description: string;
  Weight: number; // in grams
  Status: 'published' | 'draft';
  CreatedAt: string;
}

interface ProductImage {
  ImageID: string;
  ProductID: string;
  ImageURL: string;
  DisplayOrder: number;
}

interface Attribute {
  AttributeID: string;
  Name: string; // e.g. Warna, Ukuran
}

interface AttributeValue {
  ValueID: string;
  AttributeID: string;
  ValueName: string; // e.g. Hitam, Putih, S, M
}

interface ProductVariant {
  SKU: string;
  ProductID: string;
  VariantCombination: string; // e.g. "Hitam-M"
  Price: number;
  PriceStrike?: number;
  Stock: number;
  Weight: number;
  Status: 'active' | 'inactive';
}

export default function ProductManager() {
  const [activeSubTab, setActiveSubTab] = useState<'products' | 'categories' | 'attributes' | 'media'>('products');

  // --- MOCK DATABASE (PRESET DATA TO MATCH SPEC) ---
  const [categories, setCategories] = useState<Category[]>([
    { CategoryID: 'CAT-001', Name: 'Fashion', Slug: 'fashion', Description: 'Pakaian pria dan wanita premium terbaru', ImageURL: 'https://images.unsplash.com/photo-1483985988355-763728e1935b?w=600&auto=format&fit=crop&q=60', DisplayOrder: 1 },
    { CategoryID: 'CAT-002', Name: 'Elektronik', Slug: 'elektronik', Description: 'Gadget dan aksesoris pintar masa kini', ImageURL: 'https://images.unsplash.com/photo-1498049794561-7780e7231661?w=600&auto=format&fit=crop&q=60', DisplayOrder: 2 },
    { CategoryID: 'CAT-003', Name: 'Furniture', Slug: 'furniture', Description: 'Dekorasi estetis rumah idaman', ImageURL: 'https://images.unsplash.com/photo-1524758631624-e2822e304c36?w=600&auto=format&fit=crop&q=60', DisplayOrder: 3 }
  ]);

  const [subcategories, setSubcategories] = useState<Subcategory[]>([
    { SubcategoryID: 'SCAT-001', CategoryID: 'CAT-001', Name: 'Kaos', Slug: 'kaos', Description: 'Kaos berbahan serat bambu murni', DisplayOrder: 1 },
    { SubcategoryID: 'SCAT-002', CategoryID: 'CAT-001', Name: 'Kemeja', Slug: 'kemeja', Description: 'Kemeja flanel slimfit modern', DisplayOrder: 2 },
    { SubcategoryID: 'SCAT-003', CategoryID: 'CAT-002', Name: 'Smartwatch', Slug: 'smartwatch', Description: 'Jam tangan pintar berpelacak GPS', DisplayOrder: 1 }
  ]);

  const [products, setProducts] = useState<Product[]>([
    { ProductID: 'PROD-001', Name: 'Kaos Polos Premium Hasa', Slug: 'kaos-polos-premium-hasa', CategoryID: 'CAT-001', SubcategoryID: 'SCAT-001', Description: 'Kaos katun bambu 30s premium dengan sirkulasi udara luar biasa dingin.', Weight: 250, Status: 'published', CreatedAt: '2026-05-31T14:52:25Z' },
    { ProductID: 'PROD-002', Name: 'Kemeja Slimfit Flanel', Slug: 'kemeja-slimfit-flanel', CategoryID: 'CAT-001', SubcategoryID: 'SCAT-002', Description: 'Kemeja flanel bertekstur tebal lembut, cocok untuk segala acara santai.', Weight: 350, Status: 'published', CreatedAt: '2026-05-31T15:01:10Z' }
  ]);

  const [productImages, setProductImages] = useState<ProductImage[]>([
    { ImageID: 'IMG-001', ProductID: 'PROD-001', ImageURL: 'https://images.unsplash.com/photo-1521572267360-ee0c2909d518?w=600&auto=format&fit=crop&q=60', DisplayOrder: 1 },
    { ImageID: 'IMG-002', ProductID: 'PROD-001', ImageURL: 'https://images.unsplash.com/photo-1583743814966-8936f5b7be1a?w=600&auto=format&fit=crop&q=60', DisplayOrder: 2 },
    { ImageID: 'IMG-003', ProductID: 'PROD-002', ImageURL: 'https://images.unsplash.com/photo-1596755094514-f87e34085b2c?w=600&auto=format&fit=crop&q=60', DisplayOrder: 1 }
  ]);

  const [attributes, setAttributes] = useState<Attribute[]>([
    { AttributeID: 'ATTR-01', Name: 'Warna' },
    { AttributeID: 'ATTR-02', Name: 'Ukuran' }
  ]);

  const [attributeValues, setAttributeValues] = useState<AttributeValue[]>([
    { ValueID: 'VAL-01', AttributeID: 'ATTR-01', ValueName: 'Hitam' },
    { ValueID: 'VAL-02', AttributeID: 'ATTR-01', ValueName: 'Putih' },
    { ValueID: 'VAL-03', AttributeID: 'ATTR-01', ValueName: 'Merah' },
    { ValueID: 'VAL-04', AttributeID: 'ATTR-02', ValueName: 'S' },
    { ValueID: 'VAL-05', AttributeID: 'ATTR-02', ValueName: 'M' },
    { ValueID: 'VAL-06', AttributeID: 'ATTR-02', ValueName: 'L' },
    { ValueID: 'VAL-07', AttributeID: 'ATTR-02', ValueName: 'XL' }
  ]);

  const [productVariants, setProductVariants] = useState<ProductVariant[]>([
    { SKU: 'HAS-KAOS-HITAM-M', ProductID: 'PROD-001', VariantCombination: 'Hitam-M', Price: 95000, PriceStrike: 139000, Stock: 40, Weight: 250, Status: 'active' },
    { SKU: 'HAS-KAOS-HITAM-L', ProductID: 'PROD-001', VariantCombination: 'Hitam-L', Price: 95000, PriceStrike: 139000, Stock: 25, Weight: 250, Status: 'active' },
    { SKU: 'HAS-KAOS-PUTIH-M', ProductID: 'PROD-001', VariantCombination: 'Putih-M', Price: 95000, PriceStrike: 125000, Stock: 15, Weight: 250, Status: 'active' },
    { SKU: 'HAS-KAOS-PUTIH-L', ProductID: 'PROD-001', VariantCombination: 'Putih-L', Price: 95000, PriceStrike: 125000, Stock: 5, Weight: 250, Status: 'active' },
    { SKU: 'HAS-KEM-MERAH-M', ProductID: 'PROD-002', VariantCombination: 'Merah-M', Price: 175000, PriceStrike: 220000, Stock: 22, Weight: 350, Status: 'active' },
    { SKU: 'HAS-KEM-MERAH-XL', ProductID: 'PROD-002', VariantCombination: 'Merah-XL', Price: 185000, PriceStrike: 230000, Stock: 8, Weight: 350, Status: 'active' }
  ]);

  // Toast States
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'info' | 'error' } | null>(null);

  const triggerToast = (msg: string, type: 'success' | 'info' | 'error' = 'success') => {
    setToast({ message: msg, type });
    setTimeout(() => setToast(null), 3000);
  };

  // --- CRUD States ---
  // Category Form
  const [newCatName, setNewCatName] = useState('');
  const [newCatDesc, setNewCatDesc] = useState('');
  const [newCatImg, setNewCatImg] = useState('');
  const [newCatOrder, setNewCatOrder] = useState(1);

  // Subcategory Form
  const [newSubcatName, setNewSubcatName] = useState('');
  const [newSubcatCatID, setNewSubcatCatID] = useState('');
  const [newSubcatDesc, setNewSubcatDesc] = useState('');
  const [newSubcatOrder, setNewSubcatOrder] = useState(1);

  // Attribute & Value Forms
  const [newAttrName, setNewAttrName] = useState('');
  const [selectedAttrID, setSelectedAttrID] = useState('');
  const [newValName, setNewValName] = useState('');

  // Product Creator/Editor Form Slider Overlay Model
  const [isProductModalOpen, setIsProductModalOpen] = useState(false);
  const [editingProductID, setEditingProductID] = useState<string | null>(null);
  
  const [pName, setPName] = useState('');
  const [pDesc, setPDesc] = useState('');
  const [pWeight, setPWeight] = useState(200);
  const [pCatID, setPCatID] = useState('');
  const [pSubcatID, setPSubcatID] = useState('');
  const [pStatus, setPStatus] = useState<'published' | 'draft'>('published');
  
  const [pImages, setPImages] = useState<string[]>(['', '', '']); // Multi image support
  
  // Attributes selection inside product editor 
  const [selectedAttributesForProduct, setSelectedAttributesForProduct] = useState<string[]>([]);
  // Store chosen values per attribute: { 'ATTR-01': ['Hitam', 'Putih'], 'ATTR-02': ['M', 'L'] }
  const [productAttrValuesSelected, setProductAttrValuesSelected] = useState<Record<string, string[]>>({});
  
  // Live Compiled Product Variants inside product creator
  const [compiledVariants, setCompiledVariants] = useState<ProductVariant[]>([]);

  // Real-time product search / filters
  const [productSearch, setProductSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('');

  // Product Pagination & Detail Modal States
  const [productPage, setProductPage] = useState(1);
  const [productRowsPerPage, setProductRowsPerPage] = useState<number | 'all'>(5);
  const [selectedViewProduct, setSelectedViewProduct] = useState<Product | null>(null);

  // Media Manager simulation state - stock gallery images from Unsplash matching fashion/ecommerce
  const presetPhotos = [
    'https://images.unsplash.com/photo-1521572267360-ee0c2909d518?w=600&auto=format&fit=crop&q=60',
    'https://images.unsplash.com/photo-1583743814966-8936f5b7be1a?w=600&auto=format&fit=crop&q=60',
    'https://images.unsplash.com/photo-1596755094514-f87e34085b2c?w=600&auto=format&fit=crop&q=60',
    'https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?w=600&auto=format&fit=crop&q=60',
    'https://images.unsplash.com/photo-1496747611176-843222e1e57c?w=600&auto=format&fit=crop&q=60',
    'https://images.unsplash.com/photo-1507679799987-c73779587ccf?w=600&auto=format&fit=crop&q=60',
    'https://images.unsplash.com/photo-1511556532299-8f662fc26c06?w=600&auto=format&fit=crop&q=60',
    'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=600&auto=format&fit=crop&q=60'
  ];
  const [customMediaURL, setCustomMediaURL] = useState('');
  const [mediaList, setMediaList] = useState<string[]>(presetPhotos);
  const [mediaLayout, setMediaLayout] = useState<'grid' | 'list'>('grid');
  const [selectedViewMedia, setSelectedViewMedia] = useState<string | null>(null);
  const [editingMediaIndex, setEditingMediaIndex] = useState<number | null>(null);
  const [editingMediaURL, setEditingMediaURL] = useState('');

  // Confirmation Modal State
  const [confirmModal, setConfirmModal] = useState<{
    isOpen: boolean;
    title: string;
    message: string;
    onConfirm: () => void;
    isLoading: boolean;
  }>({
    isOpen: false,
    title: '',
    message: '',
    onConfirm: () => {},
    isLoading: false
  });

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && confirmModal.isOpen) {
        setConfirmModal(prev => ({ ...prev, isOpen: false }));
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [confirmModal.isOpen]);

  // --- CORE LOGIC & FUNCTIONS ---
  const handleAddCategory = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCatName.trim()) return;
    const catID = 'CAT-' + new Date().getTime();
    const slug = newCatName.toLowerCase().trim().replace(/ /g, '-').replace(/[^a-z0-9-]/g, '');
    const newCat: Category = {
      CategoryID: catID,
      Name: newCatName,
      Slug: slug,
      Description: newCatDesc,
      ImageURL: newCatImg || 'https://images.unsplash.com/photo-1521572267360-ee0c2909d518?w=600',
      DisplayOrder: Number(newCatOrder) || 1
    };

    setCategories([...categories, newCat]);
    triggerToast(`Kategori "${newCatName}" sukses disimpan di Sheet categories!`);
    
    // Clear forms
    setNewCatName('');
    setNewCatDesc('');
    setNewCatImg('');
    setNewCatOrder(Number(newCatOrder) + 1);
  };

  const handleDeleteCategory = (catId: string) => {
    // Cascade warning
    const subCount = subcategories.filter(s => s.CategoryID === catId).length;
    setCategories(categories.filter(c => c.CategoryID !== catId));
    setSubcategories(subcategories.filter(s => s.CategoryID !== catId)); // Cascade delete
    triggerToast(`Kategori berhasil terhapus. ${subCount} subkategori dihapus secara cascading!`, 'info');
  };

  const handleTriggerDeleteCategory = (catId: string) => {
    const catName = categories.find(c => c.CategoryID === catId)?.Name || catId;
    const subCount = subcategories.filter(s => s.CategoryID === catId).length;
    setConfirmModal({
      isOpen: true,
      title: 'Hapus Kategori Utama?',
      message: `Apakah Anda yakin ingin menghapus kategori "${catName}"? Tindakan ini akan menghapus kategori tersebut secara permanen beserta ${subCount} subkategori di dalamnya secara otomatis (cascading)!`,
      isLoading: false,
      onConfirm: () => {
        setConfirmModal(prev => ({ ...prev, isLoading: true }));
        setTimeout(() => {
          setConfirmModal({ isOpen: false, title: '', message: '', onConfirm: () => {}, isLoading: false });
          handleDeleteCategory(catId);
        }, 800);
      }
    });
  };

  const handleAddSubcategory = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newSubcatName.trim() || !newSubcatCatID) {
      triggerToast('Nama subkategori dan kategori induk wajib diisi!', 'error');
      return;
    }
    const scatID = 'SCAT-' + new Date().getTime();
    const slug = newSubcatName.toLowerCase().trim().replace(/ /g, '-').replace(/[^a-z0-9-]/g, '');
    const newScat: Subcategory = {
      SubcategoryID: scatID,
      CategoryID: newSubcatCatID,
      Name: newSubcatName,
      Slug: slug,
      Description: newSubcatDesc,
      DisplayOrder: Number(newSubcatOrder) || 1
    };

    setSubcategories([...subcategories, newScat]);
    triggerToast(`Subkategori "${newSubcatName}" terdaftar!`);
    setNewSubcatName('');
    setNewSubcatDesc('');
    setNewSubcatOrder(Number(newSubcatOrder) + 1);
  };

  const handleDeleteSubcategory = (subId: string) => {
    setSubcategories(subcategories.filter(s => s.SubcategoryID !== subId));
    triggerToast('Subkategori berhasil dihapus.', 'info');
  };

  const handleTriggerDeleteSubcategory = (subId: string) => {
    const subName = subcategories.find(s => s.SubcategoryID === subId)?.Name || subId;
    setConfirmModal({
      isOpen: true,
      title: 'Hapus Subkategori?',
      message: `Apakah Anda yakin ingin menghapus subkategori "${subName}" dari database?`,
      isLoading: false,
      onConfirm: () => {
        setConfirmModal(prev => ({ ...prev, isLoading: true }));
        setTimeout(() => {
          setConfirmModal({ isOpen: false, title: '', message: '', onConfirm: () => {}, isLoading: false });
          handleDeleteSubcategory(subId);
        }, 800);
      }
    });
  };

  const handleAddAttribute = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newAttrName.trim()) return;
    const attrID = 'ATTR-' + new Date().getTime();
    const newAttr: Attribute = {
      AttributeID: attrID,
      Name: newAttrName
    };
    setAttributes([...attributes, newAttr]);
    setSelectedAttrID(attrID);
    setNewAttrName('');
    triggerToast(`Atribut "${newAttrName}" dibuat.`);
  };

  const handleAddAttrValue = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newValName.trim() || !selectedAttrID) return;
    const valID = 'VAL-' + new Date().getTime();
    const newVal: AttributeValue = {
      ValueID: valID,
      AttributeID: selectedAttrID,
      ValueName: newValName
    };
    setAttributeValues([...attributeValues, newVal]);
    setNewValName('');
    triggerToast(`Opsi value "${newValName}" ditambahkan.`);
  };

  const handleDeleteAttribute = (id: string) => {
    setAttributes(attributes.filter(a => a.AttributeID !== id));
    setAttributeValues(attributeValues.filter(v => v.AttributeID !== id));
    triggerToast('Atribut dan list nilainya dihapus.', 'info');
  };

  const handleTriggerDeleteAttribute = (id: string) => {
    const attrName = attributes.find(a => a.AttributeID === id)?.Name || id;
    const valsCount = attributeValues.filter(v => v.AttributeID === id).length;
    setConfirmModal({
      isOpen: true,
      title: 'Hapus Atribut Varian?',
      message: `Apakah Anda yakin ingin menghapus atribut "${attrName}"? Tindakan ini akan menghapus atribut beserta seluruh ${valsCount} pilihan value varian di dalamnya dari database!`,
      isLoading: false,
      onConfirm: () => {
        setConfirmModal(prev => ({ ...prev, isLoading: true }));
        setTimeout(() => {
          setConfirmModal({ isOpen: false, title: '', message: '', onConfirm: () => {}, isLoading: false });
          handleDeleteAttribute(id);
        }, 850);
      }
    });
  };

  const handleDeleteAttrValue = (valId: string) => {
    setAttributeValues(attributeValues.filter(v => v.ValueID !== valId));
    triggerToast('Opsi nilai terhapus.', 'info');
  };

  const handleTriggerDeleteAttrValue = (valId: string) => {
    const valName = attributeValues.find(v => v.ValueID === valId)?.ValueName || valId;
    setConfirmModal({
      isOpen: true,
      title: 'Hapus Opsi Atribut Varian?',
      message: `Apakah Anda yakin ingin menghapus opsi "${valName}" dari atribut varian ini?`,
      isLoading: false,
      onConfirm: () => {
        setConfirmModal(prev => ({ ...prev, isLoading: true }));
        setTimeout(() => {
          setConfirmModal({ isOpen: false, title: '', message: '', onConfirm: () => {}, isLoading: false });
          handleDeleteAttrValue(valId);
        }, 700);
      }
    });
  };

  // Cartesian combinations logic for variants
  const toggleAttrSelectionForProduct = (attrId: string) => {
    const isSelected = selectedAttributesForProduct.includes(attrId);
    if (isSelected) {
      setSelectedAttributesForProduct(selectedAttributesForProduct.filter(id => id !== attrId));
      const updated = { ...productAttrValuesSelected };
      delete updated[attrId];
      setProductAttrValuesSelected(updated);
    } else {
      setSelectedAttributesForProduct([...selectedAttributesForProduct, attrId]);
      setProductAttrValuesSelected({
        ...productAttrValuesSelected,
        [attrId]: []
      });
    }
  };

  const toggleValChoiceForProduct = (attrID: string, valName: string) => {
    const current = productAttrValuesSelected[attrID] || [];
    const updated = current.includes(valName) 
      ? current.filter(n => n !== valName)
      : [...current, valName];
    
    setProductAttrValuesSelected({
      ...productAttrValuesSelected,
      [attrID]: updated
    });
  };

  // Compile Variant Combinations
  const generateVariantCombinations = () => {
    // filter selected attributes with at least one checked value
    const validAttrIDs = selectedAttributesForProduct.filter(
      id => (productAttrValuesSelected[id] || []).length > 0
    );

    if (validAttrIDs.length === 0) {
      triggerToast('Pilih setidaknya 1 atribut dan isi nilainya!', 'error');
      return;
    }

    // Cartesian product algorithm
    const arraysToCombine = validAttrIDs.map(id => productAttrValuesSelected[id]);
    
    const cartesianMultiplier = (args: string[][]): string[][] => {
      const r: string[][] = [];
      const max = args.length - 1;
      const helper = (arr: string[], i: number) => {
        for (let j = 0, l = args[i].length; j < l; j++) {
          const a = arr.concat([args[i][j]]);
          if (i === max) r.push(a);
          else helper(a, i + 1);
        }
      };
      helper([], 0);
      return r;
    };

    const combinedCombinations = cartesianMultiplier(arraysToCombine);

    // Turn combinations list into ProductVariant structures
    const targetPid = editingProductID || 'PROD-NEW';
    const compiledList: ProductVariant[] = combinedCombinations.map((combArray, idx) => {
      const combStr = combArray.join('-');
      // generate custom SKU
      const cleanedPName = pName.toLowerCase().replace(/[^a-z0-9]/g, '').substring(0, 5).toUpperCase();
      const combSlug = combArray.map(v => v.substring(0, 3).toUpperCase()).join('-');
      const generatedSKU = `HAS-${cleanedPName || 'PRD'}-${combSlug || idx}`;
      
      return {
        SKU: generatedSKU,
        ProductID: targetPid,
        VariantCombination: combStr,
        Price: 120000, // Pre-seeded price
        PriceStrike: 150000,
        Stock: 50,
        Weight: pWeight,
        Status: 'active'
      };
    });

    setCompiledVariants(compiledList);
    triggerToast(`Sistem berhasil mengompilasi ${compiledList.length} kombinasi variasi!`);
  };

  // Save / Submit full product model (Product + Images + Variants)
  const handleSaveProduct = () => {
    if (!pName.trim()) {
      triggerToast('Nama produk tidak boleh kosong!', 'error');
      return;
    }
    if (!pCatID) {
      triggerToast('Silakan pilih kategori produk dulu!', 'error');
      return;
    }

    const targetPid = editingProductID || 'PROD-' + new Date().getTime();
    const productSlug = pName.toLowerCase().trim().replace(/ /g, '-').replace(/[^a-z0-9-]/g, '');

    // 1. Upsert product
    const updatedProduct: Product = {
      ProductID: targetPid,
      Name: pName,
      Slug: productSlug,
      CategoryID: pPCatGroup.cat,
      SubcategoryID: pPCatGroup.sub,
      Description: pDesc,
      Weight: Number(pWeight) || 0,
      Status: pStatus,
      CreatedAt: editingProductID ? (products.find(p => p.ProductID === targetPid)?.CreatedAt || new Date().toISOString()) : new Date().toISOString()
    };

    // 2. Refresh Images
    const newImagesList: ProductImage[] = pImages
      .filter(url => url.trim() !== '')
      .map((url, i) => ({
        ImageID: `IMG-${targetPid}-${i}-${Math.floor(Math.random() * 100)}`,
        ProductID: targetPid,
        ImageURL: url,
        DisplayOrder: i + 1
      }));

    // 3. Keep or save Compiled Variants
    const newVariants = compiledVariants.map(v => ({ ...v, ProductID: targetPid }));

    if (editingProductID) {
      // Edit
      setProducts(products.map(p => p.ProductID === targetPid ? updatedProduct : p));
      setProductImages(productImages.filter(img => img.ProductID !== targetPid).concat(newImagesList));
      setProductVariants(productVariants.filter(v => v.ProductID !== targetPid).concat(newVariants));
      triggerToast(`Produk "${pName}" berhasil diedit di DB!`);
    } else {
      // Create
      setProducts([updatedProduct, ...products]);
      setProductImages([...productImages, ...newImagesList]);
      setProductVariants([...productVariants, ...newVariants]);
      triggerToast(`Produk baru "${pName}" sukses di-publish!`);
    }

    setIsProductModalOpen(false);
    resetProductForm();
  };

  const handleEditProductClick = (prod: Product) => {
    setEditingProductID(prod.ProductID);
    setPName(prod.Name);
    setPDesc(prod.Description);
    setPWeight(prod.Weight);
    setPStatus(prod.Status);
    
    // category binding
    const catBind = categories.find(c => c.CategoryID === prod.CategoryID);
    setPCatGroup({ cat: prod.CategoryID, sub: prod.SubcategoryID });
    
    // Images mapping
    const existingImgs = productImages.filter(img => img.ProductID === prod.ProductID).map(img => img.ImageURL);
    const mappedImgs = ['', '', ''];
    existingImgs.forEach((url, i) => { if (i < 3) mappedImgs[i] = url; });
    setPImages(mappedImgs);

    // Find its variants
    const existingVariants = productVariants.filter(v => v.ProductID === prod.ProductID);
    setCompiledVariants(existingVariants);

    // Trigger overlay modal open
    setIsProductModalOpen(true);
  };

  const handleDeleteProduct = (prodId: string) => {
    setProducts(products.filter(p => p.ProductID !== prodId));
    setProductImages(productImages.filter(img => img.ProductID !== prodId));
    setProductVariants(productVariants.filter(v => v.ProductID !== prodId));
    triggerToast('Produk dan seluruh varian + gambarnya dihapus.', 'info');
  };

  const handleTriggerDeleteProduct = (prodId: string) => {
    const prodName = products.find(p => p.ProductID === prodId)?.Name || prodId;
    setConfirmModal({
      isOpen: true,
      title: 'Hapus Produk Toko?',
      message: `Apakah Anda yakin ingin menghapus produk "${prodName}"? Tindakan ini akan menghapus produk beserta seluruh gambar gallery dan kombinasi variasi harga/stok terkait secara permanen dari database!`,
      isLoading: false,
      onConfirm: () => {
        setConfirmModal(prev => ({ ...prev, isLoading: true }));
        setTimeout(() => {
          setConfirmModal({ isOpen: false, title: '', message: '', onConfirm: () => {}, isLoading: false });
          handleDeleteProduct(prodId);
        }, 850);
      }
    });
  };

  const handleTriggerDeleteMedia = (index: number) => {
    setConfirmModal({
      isOpen: true,
      title: 'Hapus File Media?',
      message: 'Apakah Anda yakin ingin menghapus file gambar ini dari pusat galeri media manager Anda?',
      isLoading: false,
      onConfirm: () => {
        setConfirmModal(prev => ({ ...prev, isLoading: true }));
        setTimeout(() => {
          setConfirmModal({ isOpen: false, title: '', message: '', onConfirm: () => {}, isLoading: false });
          const newList = [...mediaList];
          newList.splice(index, 1);
          setMediaList(newList);
          triggerToast('Media berhasil dihapus.');
        }, 750);
      }
    });
  };

  const resetProductForm = () => {
    setEditingProductID(null);
    setPName('');
    setPDesc('');
    setPWeight(200);
    setPCatGroup({ cat: '', sub: '' });
    setPStatus('published');
    setPImages(['', '', '']);
    setSelectedAttributesForProduct([]);
    setProductAttrValuesSelected({});
    setCompiledVariants([]);
  };

  // PCat and Subcat paired states
  const [pPCatGroup, setPCatGroup] = useState({ cat: '', sub: '' });
  
  const handleAddNewMedia = (e: React.FormEvent) => {
    e.preventDefault();
    if (!customMediaURL.trim()) return;
    setMediaList([customMediaURL, ...mediaList]);
    setCustomMediaURL('');
    triggerToast('Media URL eksternal disimpan di media bin.');
  };

  // Filtered Products
  const filteredProducts = useMemo(() => {
    return products.filter(prod => {
      const matchText = prod.Name.toLowerCase().includes(productSearch.toLowerCase()) || 
                        prod.Description.toLowerCase().includes(productSearch.toLowerCase());
      const matchCat = categoryFilter === '' ? true : prod.CategoryID === categoryFilter;
      return matchText && matchCat;
    });
  }, [products, productSearch, categoryFilter]);

  // Pagination computations
  const paginatedProducts = useMemo(() => {
    if (productRowsPerPage === 'all') {
      return filteredProducts;
    }
    const startIndex = (productPage - 1) * productRowsPerPage;
    return filteredProducts.slice(startIndex, startIndex + productRowsPerPage);
  }, [filteredProducts, productPage, productRowsPerPage]);

  const totalProductPages = useMemo(() => {
    if (productRowsPerPage === 'all') return 1;
    return Math.ceil(filteredProducts.length / productRowsPerPage);
  }, [filteredProducts, productRowsPerPage]);

  useEffect(() => {
    if (productPage > totalProductPages && totalProductPages > 0) {
      setProductPage(totalProductPages);
    }
  }, [filteredProducts, productRowsPerPage, totalProductPages, productPage]);

  // Export & Import Handlers for Products Database
  const handleExportProductsExcel = () => {
    const excelData = products.map(p => {
      const catName = categories.find(c => c.CategoryID === p.CategoryID)?.Name || '-';
      const subcatName = subcategories.find(s => s.SubcategoryID === p.SubcategoryID)?.Name || '-';
      const countOfVariants = productVariants.filter(v => v.ProductID === p.ProductID).length;
      const minPrice = Math.min(...productVariants.filter(v => v.ProductID === p.ProductID).map(v => v.Price), 0);
      const maxPrice = Math.max(...productVariants.filter(v => v.ProductID === p.ProductID).map(v => v.Price), 0);
      const totalStock = productVariants.filter(v => v.ProductID === p.ProductID).reduce((a, b) => a + b.Stock, 0);

      return {
        'Product ID': p.ProductID,
        'Nama Produk': p.Name,
        'Kategori': catName,
        'Subkategori': subcatName,
        'Deskripsi': p.Description,
        'Berat (gr)': p.Weight,
        'Harga Terendah': minPrice || 0,
        'Harga Tertinggi': maxPrice || 0,
        'Total Stok': totalStock,
        'Jumlah Varian': countOfVariants,
        'Status': p.Status,
        'Tanggal Dibuat': new Date(p.CreatedAt).toLocaleDateString('id-ID')
      };
    });

    const worksheet = XLSX.utils.json_to_sheet(excelData);
    worksheet['!cols'] = [
      { wch: 15 }, // ID
      { wch: 25 }, // Nama
      { wch: 15 }, // Kategori
      { wch: 15 }, // Sub
      { wch: 40 }, // Deskripsi
      { wch: 12 }, // Berat
      { wch: 15 }, // Harga Min
      { wch: 15 }, // Harga Max
      { wch: 12 }, // Total Stok
      { wch: 15 }, // Varian Count
      { wch: 12 }, // Status
      { wch: 18 }  // Tanggal
    ];

    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, "Database Produk");
    XLSX.writeFile(workbook, `database_produk_${new Date().toISOString().split('T')[0]}.xlsx`);
    triggerToast('Database Produk berhasil diekspor ke Excel asli (.xlsx)!');
  };

  const handleExportProductsCSV = () => {
    const headers = ['ProductID', 'Name', 'CategoryID', 'SubcategoryID', 'Description', 'Weight', 'Status', 'CreatedAt'];
    const rows = products.map(p => [
      `"${p.ProductID}"`,
      `"${p.Name.replace(/"/g, '""')}"`,
      `"${p.CategoryID}"`,
      `"${p.SubcategoryID}"`,
      `"${p.Description.replace(/"/g, '""')}"`,
      p.Weight,
      `"${p.Status}"`,
      `"${p.CreatedAt}"`
    ]);
    
    const csvContent = "\uFEFF" + [headers.join(','), ...rows.map(e => e.join(','))].join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.setAttribute("download", `database_produk_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    triggerToast('Database Produk berhasil diekspor ke CSV.');
  };

  const handleExportProductsPDF = () => {
    const printWindow = window.open('', '_blank');
    if (!printWindow) {
      triggerToast('Gagal memproses ekspor PDF, pop-up diblokir browser!', 'error');
      return;
    }
    
    let rowsHtml = '';
    products.forEach((p) => {
      const catName = categories.find(c => c.CategoryID === p.CategoryID)?.Name || '-';
      const countOfVariants = productVariants.filter(v => v.ProductID === p.ProductID).length;
      const minPrice = Math.min(...productVariants.filter(v => v.ProductID === p.ProductID).map(v => v.Price), 0);
      const maxPrice = Math.max(...productVariants.filter(v => v.ProductID === p.ProductID).map(v => v.Price), 0);
      const totalStock = productVariants.filter(v => v.ProductID === p.ProductID).reduce((a, b) => a + b.Stock, 0);

      rowsHtml += `
        <tr style="border-bottom: 1px solid #e2e8f0;">
          <td style="padding: 10px; font-family: monospace; font-size: 11px;">${p.ProductID}</td>
          <td style="padding: 10px; font-weight: bold;">${p.Name}</td>
          <td style="padding: 10px;">${catName}</td>
          <td style="padding: 10px; font-size: 11px;">${p.Weight}g</td>
          <td style="padding: 10px; font-size: 11px; text-align: center;">${totalStock} Pcs (${countOfVariants} Var)</td>
          <td style="padding: 10px; text-align: right; font-weight: bold; color: #4F46E5;">
            ${minPrice > 0 ? `Rp${minPrice.toLocaleString('id-ID')} - Rp${maxPrice.toLocaleString('id-ID')}` : 'Rp0'}
          </td>
          <td style="padding: 10px; text-align: center; font-size: 11px;">
            <span style="padding: 2px 6px; border-radius: 4px; font-size: 9px; font-weight: bold; background-color: ${p.Status === 'published' ? '#d1fae5' : '#f3f4f6'}; color: ${p.Status === 'published' ? '#065f46' : '#374151'}; text-transform: uppercase;">
              ${p.Status}
            </span>
          </td>
        </tr>
      `;
    });
    
    printWindow.document.write(`
      <html>
        <head>
          <title>Database Produk | HasaStore CMS</title>
          <style>
            body { font-family: 'Segoe UI', Arial, sans-serif; color: #1e293b; padding: 40px; }
            .header { border-bottom: 2px solid #4f46e5; padding-bottom: 20px; margin-bottom: 30px; display: flex; justify-content: space-between; align-items: flex-end; }
            .title { font-size: 24px; font-weight: bold; color: #1f2937; margin: 0; }
            .info { font-size: 12px; color: #64748b; text-align: right; }
            table { width: 100%; border-collapse: collapse; margin-top: 10px; }
            th { background-color: #f1f5f9; color: #475569; font-weight: bold; text-align: left; padding: 12px 10px; border-bottom: 2px solid #cbd5e1; font-size: 12px; }
            td { font-size: 12px; }
            .footer { margin-top: 50px; font-size: 11px; text-align: center; color: #94a3b8; border-top: 1px solid #e2e8f0; padding-top: 20px; }
            @media print {
              body { padding: 0; }
              .no-print { display: none; }
            }
          </style>
        </head>
        <body>
          <div class="header">
            <div>
              <h1 class="title">REKAP DATABASE PRODUK</h1>
              <p style="margin: 5px 0 0px 0; font-size: 14px; color: #4F46E5; font-weight: bold;">HasaStore Blogger E-Commerce CMS</p>
            </div>
            <div class="info">
              <p style="margin: 0;">Dicetak: \${new Date().toLocaleString('id-ID')}</p>
              <p style="margin: 4px 0 0 0;">Total Records: \${products.length} Produk</p>
            </div>
          </div>
          
          <div class="no-print" style="margin-bottom: 20px; background-color: #e0e7ff; padding: 12px; border-radius: 8px; border: 1px solid #c7d2fe; font-size: 12px; color: #3730a3; font-weight: bold;">
            💡 Tips: Di jendela print yang muncul, pilih opsi <strong>"Save as PDF" / "Simpan sebagai PDF"</strong> pada pilihan printer tujuan untuk menyimpannya sebagai berkas PDF berkualitas tinggi.
          </div>
          
          <table>
            <thead>
              <tr>
                <th>ID</th>
                <th>Nama Produk</th>
                <th>Kategori</th>
                <th>Berat</th>
                <th style="text-align: center;">Stok/Varian</th>
                <th style="text-align: right;">Rentang Harga</th>
                <th style="text-align: center;">Status</th>
              </tr>
            </thead>
            <tbody>
              \${rowsHtml}
            </tbody>
          </table>
          
          <div class="footer">
            <p>© 2026 HasaStore E-Commerce Blogspot CMS. All system logs and data records are protected by audit limits.</p>
          </div>
          
          <script>
            window.onload = function() {
              setTimeout(function() {
                window.print();
              }, 500);
            }
          </script>
        </body>
      </html>
    `);
    printWindow.document.close();
    triggerToast('Jendela Print PDF berhasil dibuat.');
  };

  const downloadProductsCSVTemplate = () => {
    const headers = ['ProductID', 'Name', 'CategoryID', 'SubcategoryID', 'Description', 'Weight', 'Status'];
    const sampleRow = ['PROD-SAMPLE', 'Kaos Polos Premium Hasa', 'CAT-001', 'SCAT-001', 'Kaos katun bambu super nyaman', '200', 'published'];
    
    const csvContent = "\uFEFF" + [headers.join(','), sampleRow.join(',')].join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.setAttribute("download", `template_import_produk.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    triggerToast('Template CSV berhasil diunduh. Gunakan ini sebagai acuan impor.');
  };

  const handleImportProductsFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    
    const reader = new FileReader();
    reader.onload = (event) => {
      const text = event.target?.result as string;
      if (!text) return;
      
      const lines = text.split(/\r\n|\n/);
      if (lines.length <= 1) {
        triggerToast('File kosong atau format salah!', 'error');
        return;
      }
      
      const newProductsList = [...products];
      let addedCount = 0;
      
      for (let i = 1; i < lines.length; i++) {
        const line = lines[i].trim();
        if (!line) continue;
        
        const columns = line.split(/,(?=(?:(?:[^"]*"){2})*[^"]*$)/);
        if (columns.length >= 2) {
          const id = columns[0]?.replace(/^"|"$/g, '').trim() || ('PROD-' + (new Date().getTime() + i));
          const name = columns[1]?.replace(/^"|"$/g, '').trim();
          const catID = (columns[2] || '').replace(/^"|"$/g, '').trim() || 'CAT-001';
          const subcatID = (columns[3] || '').replace(/^"|"$/g, '').trim();
          const desc = (columns[4] || '').replace(/^"|"$/g, '').trim();
          const weightStr = (columns[5] || '').replace(/^"|"$/g, '').trim() || '200';
          const status = (columns[6] || '').replace(/^"|"$/g, '').trim() === 'draft' ? 'draft' : 'published';
          
          if (name && !newProductsList.some(p => p.ProductID === id)) {
            newProductsList.push({
              ProductID: id,
              Name: name,
              Slug: name.toLowerCase().replace(/ /g, '-').replace(/[^a-z0-9-]/g, ''),
              CategoryID: catID,
              SubcategoryID: subcatID,
              Description: desc,
              Weight: parseInt(weightStr) || 200,
              Status: status as any,
              CreatedAt: new Date().toISOString()
            });
            addedCount++;
          }
        }
      }
      
      if (addedCount > 0) {
        setProducts(newProductsList);
        setProductPage(1);
        triggerToast(`Berhasil mengimpor \${addedCount} data produk baru!`);
      } else {
        triggerToast('Tidak ada data baru yang divalidasi. Periksa apakah ID sudah terdaftar.', 'error');
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  return (
    <div className="space-y-6">
      
      {/* Dynamic Toast Element */}
      <AnimatePresence>
        {toast && (
          <motion.div 
            initial={{ opacity: 0, y: 50, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.9 }}
            className={`fixed bottom-6 right-6 z-50 p-4 rounded-xl shadow-lg border text-xs font-bold leading-normal flex items-center gap-2.5 max-w-sm ${
              toast.type === 'success' ? 'bg-emerald-50 border-emerald-250 text-emerald-800' :
              toast.type === 'error' ? 'bg-rose-50 border-rose-250 text-rose-800' :
              'bg-blue-50 border-blue-250 text-blue-800'
            }`}
          >
            <CheckCircle2 className="w-5 h-5 shrink-0" />
            <span>{toast.message}</span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* MODULE HEADER TABS */}
      <div className="bg-white border border-slate-205 rounded-xl p-2.5 shadow-3xs flex flex-wrap gap-2">
        <button
          onClick={() => setActiveSubTab('products')}
          className={`flex items-center gap-1.5 px-4 py-2.5 rounded-lg text-xs font-bold transition cursor-pointer ${
            activeSubTab === 'products'
              ? 'bg-indigo-600 text-white shadow-xs'
              : 'text-slate-650 hover:bg-slate-50'
          }`}
        >
          <ShoppingBag className="w-4 h-4" /> Kelola Produk & Kombinasi Varian
        </button>
        <button
          onClick={() => setActiveSubTab('categories')}
          className={`flex items-center gap-1.5 px-4 py-2.5 rounded-lg text-xs font-bold transition cursor-pointer ${
            activeSubTab === 'categories'
              ? 'bg-indigo-600 text-white shadow-xs'
              : 'text-slate-650 hover:bg-slate-50'
          }`}
        >
          <FolderTree className="w-4 h-4" /> Kategori & Subkategori
        </button>
        <button
          onClick={() => setActiveSubTab('attributes')}
          className={`flex items-center gap-1.5 px-4 py-2.5 rounded-lg text-xs font-bold transition cursor-pointer ${
            activeSubTab === 'attributes'
              ? 'bg-indigo-600 text-white shadow-xs'
              : 'text-slate-650 hover:bg-slate-50'
          }`}
        >
          <SlidersHorizontal className="w-4 h-4" /> Atribut & Nilai Varian
        </button>
        <button
          onClick={() => setActiveSubTab('media')}
          className={`flex items-center gap-1.5 px-4 py-2.5 rounded-lg text-xs font-bold transition cursor-pointer ${
            activeSubTab === 'media'
              ? 'bg-indigo-600 text-white shadow-xs'
              : 'text-slate-650 hover:bg-slate-50'
          }`}
        >
          <ImageIcon className="w-4 h-4" /> Media Manager
        </button>
      </div>

      {/* RENDER ACTIVE TAB */}

      {/* TAB 1: PRODUCTS & COMBINATIONS */}
      {activeSubTab === 'products' && (
        <div className="space-y-6 animate-fadeIn">
          <div className="bg-white border border-slate-205 rounded-2xl p-6 shadow-xs text-slate-800">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
              <div className="space-y-1">
                <h3 className="text-slate-900 font-bold flex items-center gap-1 text-sm md:text-base">
                  <ShoppingBag className="text-indigo-600 w-4.5 h-4.5" /> Database Produk & Varian (products table)
                </h3>
                <p className="text-xs text-slate-500">
                  Masukkan produk, tautkan media galeri, dan biarkan sistem me-multiply opsi atribut menjadi sub-SKU variant combination yang valid.
                </p>
              </div>
              <button
                onClick={() => { resetProductForm(); setIsProductModalOpen(true); }}
                className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold rounded-xl transition cursor-pointer shadow-xs"
              >
                <Plus className="w-4 h-4" /> Tambah Produk Baru
              </button>
            </div>

            {/* EXPORT & IMPORT TOOLS BAR */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-5 p-4 bg-indigo-50/40 rounded-xl border border-indigo-100">
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-[10px] text-indigo-700 font-extrabold uppercase bg-indigo-100/70 border border-indigo-200 px-2.5 py-1.5 rounded-lg tracking-wider">Ekspor Data</span>
                <div className="flex flex-wrap items-center gap-2">
                  <button 
                    onClick={handleExportProductsExcel}
                    className="inline-flex items-center gap-1.5 px-3 py-2 bg-white hover:bg-slate-50 border border-slate-200 rounded-lg text-xs font-bold text-slate-700 hover:text-slate-900 transition shadow-3xs cursor-pointer"
                    title="Simpan sebagai berkas Excel asli (.xlsx)"
                  >
                    <FileSpreadsheet className="w-3.5 h-3.5 text-emerald-650" />
                    <span>Excel</span>
                  </button>
                  <button 
                    onClick={handleExportProductsCSV}
                    className="inline-flex items-center gap-1.5 px-3 py-2 bg-white hover:bg-slate-50 border border-slate-200 rounded-lg text-xs font-bold text-slate-700 hover:text-slate-900 transition shadow-3xs cursor-pointer"
                    title="Unduh sebagai file CSV standar"
                  >
                    <Download className="w-3.5 h-3.5 text-blue-600" />
                    <span>CSV</span>
                  </button>
                  <button 
                    onClick={handleExportProductsPDF}
                    className="inline-flex items-center gap-1.5 px-3 py-2 bg-white hover:bg-slate-50 border border-slate-200 rounded-lg text-xs font-bold text-slate-700 hover:text-slate-900 transition shadow-3xs cursor-pointer"
                    title="Buka layout rekapan cetak / Simpan PDF"
                  >
                    <FileText className="w-3.5 h-3.5 text-rose-600" />
                    <span>PDF / Cetak</span>
                  </button>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <span className="text-[10px] text-indigo-700 font-extrabold uppercase bg-indigo-100/70 border border-indigo-200 px-2.5 py-1.5 rounded-lg tracking-wider">Impor Data</span>
                <div className="flex flex-wrap items-center gap-2">
                  <label className="inline-flex items-center gap-1.5 px-3 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-xs font-bold transition shadow-3xs cursor-pointer">
                    <Upload className="w-3.5 h-3.5" />
                    <span>Impor CSV / Excel</span>
                    <input 
                      type="file" 
                      accept=".csv,.xlsx" 
                      onChange={handleImportProductsFile} 
                      className="hidden" 
                    />
                  </label>
                  <button
                    onClick={downloadProductsCSVTemplate}
                    className="inline-flex items-center gap-1.5 px-3 py-2 bg-white hover:bg-slate-50 border border-slate-200 rounded-lg text-xs font-bold text-slate-705 hover:text-slate-900 transition shadow-3xs cursor-pointer"
                    title="Unduh template Excel/CSV yang valid"
                  >
                    <Download className="w-3.5 h-3.5 text-blue-600" />
                    <span>Unduh Template</span>
                  </button>
                </div>
              </div>
            </div>

            {/* SELECTION BAR TOOLS */}
            <div className="grid grid-cols-1 sm:grid-cols-12 gap-3 mb-5 p-3.5 bg-slate-50 rounded-xl border border-slate-200">
              <div className="sm:col-span-8 relative">
                <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
                <input
                  type="text"
                  placeholder="Cari produk berdasarkan nama, deskripsi..."
                  value={productSearch}
                  onChange={(e) => {
                    setProductSearch(e.target.value);
                    setProductPage(1);
                  }}
                  className="w-full pl-9 pr-4 py-2 bg-white border border-slate-200 rounded-lg text-xs font-semibold focus:outline-none focus:ring-1 focus:ring-indigo-505"
                />
              </div>
              <div className="sm:col-span-4">
                <select
                  value={categoryFilter}
                  onChange={(e) => {
                    setCategoryFilter(e.target.value);
                    setProductPage(1);
                  }}
                  className="w-full px-3 py-2 bg-white border border-slate-200 rounded-lg text-xs font-bold text-slate-700 outline-none cursor-pointer"
                >
                  <option value="">Semua Kategori</option>
                  {categories.map(c => (
                    <option key={c.CategoryID} value={c.CategoryID}>{c.Name}</option>
                  ))}
                </select>
              </div>
            </div>

            {/* TOTAL ITEMS AND ROWS SELECTOR ABOVE TABLE */}
            <div className="flex flex-wrap items-center justify-between gap-3 mb-4 text-xs font-semibold text-slate-500">
              <div className="flex items-center gap-2">
                <span>Tampilkan</span>
                <select
                  value={productRowsPerPage}
                  onChange={(e) => {
                    const val = e.target.value;
                    setProductRowsPerPage(val === 'all' ? 'all' : Number(val));
                    setProductPage(1);
                  }}
                  className="px-2 py-1 border border-slate-250 bg-white rounded-lg text-[11px] font-bold text-slate-705 outline-none cursor-pointer"
                >
                  <option value={5}>5 Baris</option>
                  <option value={10}>10 Baris</option>
                  <option value={20}>20 Baris</option>
                  <option value={50}>50 Baris</option>
                  <option value="all">Semua</option>
                </select>
                <span>dari total <strong className="text-indigo-650 font-bold">{filteredProducts.length}</strong> produk sesuai filter</span>
              </div>
              
              <div className="text-slate-400 text-[11px] font-bold uppercase tracking-wide">
                Halaman {productPage} dari {totalProductPages || 1}
              </div>
            </div>

            {/* PRODUCTS LIST TABLE */}
            <div className="overflow-x-auto border border-slate-200 rounded-2xl bg-white shadow-3xs">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-slate-200 bg-slate-50/75 text-slate-500 text-[10px] uppercase font-bold tracking-wider">
                    <th className="p-3.5 text-center w-12">No</th>
                    <th className="p-3.5">Informasi Produk</th>
                    <th className="p-3.5">Kategori</th>
                    <th className="p-3.5">Varian & Stok</th>
                    <th className="p-3.5">Rentang Harga</th>
                    <th className="p-3.5">Status</th>
                    <th className="p-3.5 text-right w-52">Aksi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {paginatedProducts.map((prod, index) => {
                    const headImg = productImages.find(img => img.ProductID === prod.ProductID && img.DisplayOrder === 1)?.ImageURL || presetPhotos[0];
                    const countOfVariants = productVariants.filter(v => v.ProductID === prod.ProductID).length;
                    const prices = productVariants.filter(v => v.ProductID === prod.ProductID).map(v => v.Price);
                    const minPrice = prices.length ? Math.min(...prices) : 0;
                    const maxPrice = prices.length ? Math.max(...prices) : 0;
                    const totalStock = productVariants.filter(v => v.ProductID === prod.ProductID).reduce((a, b) => a + b.Stock, 0);
                    const rowNo = productRowsPerPage === 'all' ? index + 1 : (productPage - 1) * productRowsPerPage + index + 1;

                    return (
                      <tr key={prod.ProductID} className="hover:bg-slate-50/40 text-xs text-slate-700 transition">
                        {/* NO */}
                        <td className="p-3.5 text-center font-mono font-bold text-slate-400 text-[10px]">
                          {String(rowNo).padStart(2, '0')}
                        </td>
                        
                        {/* THUMBNAIL + NAME + ID */}
                        <td className="p-3.5">
                          <div className="flex items-center gap-3">
                            <div className="w-10 h-10 rounded-lg bg-slate-100 border border-slate-200 overflow-hidden shrink-0 relative">
                              <img referrerPolicy="no-referrer" src={headImg} alt={prod.Name} className="w-full h-full object-cover" />
                            </div>
                            <div className="min-w-0">
                              <p className="font-bold text-slate-900 truncate max-w-[200px] leading-tight" title={prod.Name}>{prod.Name}</p>
                              <div className="flex items-center gap-2 mt-1">
                                <span className="font-mono text-[9px] text-slate-400 font-semibold">{prod.ProductID}</span>
                                <span className="text-[10px] text-slate-400 font-bold">• {prod.Weight}g</span>
                              </div>
                            </div>
                          </div>
                        </td>
                        
                        {/* CATEGORY */}
                        <td className="p-3.5">
                          <span className="px-1.5 py-0.5 rounded bg-indigo-50 border border-indigo-150 text-[9px] text-indigo-700 font-bold uppercase tracking-wide">
                            {categories.find(c => c.CategoryID === prod.CategoryID)?.Name || 'No Cat'}
                          </span>
                        </td>
                        
                        {/* VARIAN & STOK */}
                        <td className="p-3.5">
                          <span className="font-bold text-slate-800">{totalStock} Pcs</span>
                          <span className="text-[10px] text-slate-400 block font-semibold mt-0.5">({countOfVariants} Varian)</span>
                        </td>
                        
                        {/* PRICE RANGE */}
                        <td className="p-3.5">
                          <span className="font-mono font-bold text-indigo-700">
                            {minPrice > 0 ? `Rp${minPrice.toLocaleString('id-ID')} - Rp${maxPrice.toLocaleString('id-ID')}` : 'Belum Ada Harga'}
                          </span>
                        </td>
                        
                        {/* STATUS BADGE */}
                        <td className="p-3.5">
                          <span className={`px-2 py-0.5 rounded text-[9px] font-bold inline-block border ${
                            prod.Status === 'published' 
                              ? 'bg-emerald-50 border-emerald-250 text-emerald-700' 
                              : 'bg-slate-50 border-slate-250 text-slate-500'
                          }`}>
                            {prod.Status === 'published' ? 'PUBLISHED' : 'DRAFT'}
                          </span>
                        </td>
                        
                        {/* ACTIONS */}
                        <td className="p-3.5 text-right">
                          <div className="flex items-center justify-end gap-1 px-1">
                            <button
                              onClick={() => setSelectedViewProduct(prod)}
                              className="p-1 px-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded transition text-[10px] font-bold flex items-center gap-1 cursor-pointer"
                              title="Lihat Detail Produk"
                            >
                              <Eye className="w-3 h-3 text-slate-500" />
                              <span>Lihat</span>
                            </button>
                            <button
                              onClick={() => handleEditProductClick(prod)}
                              className="p-1 px-1.5 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 rounded transition text-[10px] font-bold flex items-center gap-1 cursor-pointer"
                              title="Edit Detail / Varian"
                            >
                              <Edit className="w-3 h-3 text-indigo-600" />
                              <span>Ubah</span>
                            </button>
                            <button
                              onClick={() => handleTriggerDeleteProduct(prod.ProductID)}
                              className="p-1 px-1.5 bg-rose-50 hover:bg-rose-100 text-rose-600 rounded transition text-[10px] font-bold flex items-center gap-1 cursor-pointer"
                              title="Hapus Produk"
                            >
                              <Trash2 className="w-3 h-3 text-rose-650" />
                              <span>Hapus</span>
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                  
                  {filteredProducts.length === 0 && (
                    <tr>
                      <td colSpan={7} className="p-12 text-center text-slate-400 space-y-2">
                        <ShoppingBag className="w-8 h-8 mx-auto text-slate-300" />
                        <p className="text-xs font-semibold">Tidak ada produk yang sesuai dengan pencarian Anda.</p>
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>

            {/* PAGINATION AREA UNDER THE TABLE */}
            {totalProductPages > 1 && (
              <div className="flex flex-col sm:flex-row items-center justify-between mt-4 bg-slate-50 border border-slate-200 p-3.5 rounded-xl gap-3">
                <div className="text-[11px] text-slate-500 font-bold uppercase tracking-wider">
                  Menampilkan {paginatedProducts.length} Produk dari total {filteredProducts.length} filtered
                </div>
                <div className="flex items-center gap-1.5">
                  <button
                    disabled={productPage === 1}
                    onClick={() => setProductPage(prev => Math.max(prev - 1, 1))}
                    className="p-1.5 rounded-lg border border-slate-200 hover:bg-slate-100 disabled:opacity-40 disabled:cursor-not-allowed bg-white cursor-pointer transition"
                  >
                    <ChevronLeft className="w-4 h-4 text-slate-500" />
                  </button>
                  
                  {Array.from({ length: totalProductPages }).map((_, i) => {
                    const pageNum = i + 1;
                    return (
                      <button
                        key={pageNum}
                        onClick={() => setProductPage(pageNum)}
                        className={`w-7 h-7 text-xs font-bold rounded-lg transition cursor-pointer ${
                          productPage === pageNum 
                            ? 'bg-indigo-600 text-white shadow-xs' 
                            : 'border border-slate-200 hover:bg-slate-100 bg-white text-slate-650'
                        }`}
                      >
                        {pageNum}
                      </button>
                    );
                  })}
                  
                  <button
                    disabled={productPage === totalProductPages}
                    onClick={() => setProductPage(prev => Math.min(prev + 1, totalProductPages))}
                    className="p-1.5 rounded-lg border border-slate-200 hover:bg-slate-100 disabled:opacity-40 disabled:cursor-not-allowed bg-white cursor-pointer transition"
                  >
                    <ChevronRight className="w-4 h-4 text-slate-500" />
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* PRODUCT MAIN ADD/EDIT FULL MODAL OVERLAY */}
      <AnimatePresence>
        {isProductModalOpen && (
          <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 flex items-center justify-end">
            <motion.div 
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ type: 'spring', damping: 25 }}
              className="bg-white w-full max-w-2xl h-full shadow-2xl flex flex-col justify-between"
            >
              {/* Header */}
              <div className="p-6 border-b border-slate-200 flex items-center justify-between">
                <div>
                  <h4 className="text-slate-900 font-bold text-sm md:text-base flex items-center gap-1.5">
                    <Sparkles className="text-indigo-600 w-5 h-5 animate-spin" /> {editingProductID ? 'Ubah Informasi Produk' : 'Tulis Produk E-Commerce Baru'}
                  </h4>
                  <p className="text-[11px] text-slate-500 mt-0.5">Semua data secara live disinkronisasikan ke multi sheets tables.</p>
                </div>
                <button 
                  onClick={() => setIsProductModalOpen(false)}
                  className="p-1.5 hover:bg-slate-100 rounded-lg cursor-pointer text-slate-450"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {/* Form scrollable Area */}
              <div className="flex-1 overflow-y-auto p-6 space-y-6">
                
                {/* Section 1: Core details */}
                <div className="space-y-4">
                  <h5 className="text-[10px] font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1">
                    <Check className="w-3.5 h-3.5 text-indigo-600" /> Detail Dasar Produk
                  </h5>

                  <div className="space-y-1">
                    <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wide">Nama Produk</label>
                    <input
                      type="text"
                      value={pName}
                      onChange={(e) => setPName(e.target.value)}
                      placeholder="Contoh: Kaos Polos Bamboo Cotton V-Neck"
                      className="w-full px-3 py-2.5 border border-slate-200 rounded-xl text-xs font-semibold focus:outline-none focus:ring-1 focus:ring-indigo-500"
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="space-y-1">
                      <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wide">Kategori Induk & Sub</label>
                      <select
                        value={pPCatGroup.cat}
                        onChange={(e) => {
                          const catId = e.target.value;
                          const mappedSub = subcategories.find(s => s.CategoryID === catId)?.SubcategoryID || '';
                          setPCatGroup({ cat: catId, sub: mappedSub });
                        }}
                        className="w-full px-3 py-2.5 border border-slate-200 rounded-xl text-xs font-bold text-slate-700 outline-none cursor-pointer"
                      >
                        <option value="">Pilih Kategori</option>
                        {categories.map(c => (
                          <option key={c.CategoryID} value={c.CategoryID}>{c.Name}</option>
                        ))}
                      </select>
                    </div>

                    <div className="space-y-1">
                      <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wide">Kategori Anak (Subkategori)</label>
                      <select
                        value={pPCatGroup.sub}
                        onChange={(e) => setPCatGroup({ ...pPCatGroup, sub: e.target.value })}
                        disabled={!pPCatGroup.cat}
                        className="w-full px-3 py-2.5 border border-slate-200 rounded-xl text-xs font-bold text-slate-700 outline-none cursor-pointer disabled:bg-slate-50 disabled:text-slate-400"
                      >
                        <option value="">Pilih Subkategori</option>
                        {subcategories.filter(s => s.CategoryID === pPCatGroup.cat).map(sub => (
                          <option key={sub.SubcategoryID} value={sub.SubcategoryID}>{sub.Name}</option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="space-y-1">
                      <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wide">Berat Dasar (Gram)</label>
                      <input
                        type="number"
                        value={pWeight}
                        onChange={(e) => setPWeight(Number(e.target.value) || 0)}
                        placeholder="250"
                        className="w-full px-3 py-2.5 border border-slate-200 rounded-xl text-xs font-semibold focus:outline-none"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wide">Status Publikasi</label>
                      <div className="flex gap-2">
                        {['published', 'draft'].map((st) => (
                          <button
                            key={st}
                            type="button"
                            onClick={() => setPStatus(st as any)}
                            className={`flex-1 py-2.5 text-xs font-bold rounded-xl border transition uppercase tracking-wide cursor-pointer ${
                              pStatus === st
                                ? 'bg-slate-900 border-slate-900 text-white'
                                : 'bg-white border-slate-200 text-slate-500 hover:border-slate-350'
                            }`}
                          >
                            {st}
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>

                  <div className="space-y-1">
                    <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wide">Deskripsi Lengkap Produk</label>
                    <textarea
                      value={pDesc}
                      onChange={(e) => setPDesc(e.target.value)}
                      placeholder="Tulis spesifikasi baju, bahan, dan cara merawat..."
                      rows={3}
                      className="w-full px-3 py-2.5 border border-slate-200 rounded-xl text-xs font-semibold focus:outline-none focus:ring-1 focus:ring-indigo-500"
                    />
                  </div>
                </div>

                {/* Section 2: Multi links galleries */}
                <div className="space-y-4 pt-4 border-t border-slate-100">
                  <h5 className="text-[10px] font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1">
                    <ImagePlus className="w-4 h-4 text-indigo-500" /> Galeri Gambar Produk (Max 3 Slider Photo)
                  </h5>
                  
                  <div className="space-y-3">
                    {pImages.map((imgUrl, i) => (
                      <div key={i} className="flex gap-2.5 items-center">
                        <span className="text-[10px] font-bold text-slate-400 font-mono">#{i + 1}</span>
                        <input
                          type="text"
                          value={imgUrl}
                          onChange={(e) => {
                            const copy = [...pImages];
                            copy[i] = e.target.value;
                            setPImages(copy);
                          }}
                          placeholder="Masukkan tautan URL Gambar (https://unsplash.com/...)"
                          className="flex-1 px-3 py-2 border border-slate-200 rounded-lg text-xs font-mono font-medium focus:outline-none"
                        />
                        {imgUrl && (
                          <div className="w-10 h-10 border border-slate-100 rounded-lg overflow-hidden shrink-0">
                            <img referrerPolicy="no-referrer" src={imgUrl} alt="Thumbnail preview" className="w-full h-full object-cover" />
                          </div>
                        )}
                      </div>
                    ))}
                    <p className="text-[10px] text-slate-400 leading-normal">
                      *Klik tab <strong>Media Manager</strong> di atas sejenak untuk menyalin URL foto estetik stok gratis dari galeri Unsplash kami yang siap pakai.
                    </p>
                  </div>
                </div>

                {/* Section 3: Automatic compiled combinations matrix */}
                <div className="space-y-4 pt-4 border-t border-slate-100">
                  <div className="flex items-center justify-between">
                    <h5 className="text-[10px] font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                      <GitBranch className="w-4 h-4 text-emerald-500" /> Kompiler Variasi Otomatis (Matrix Builder)
                    </h5>
                    <button
                      type="button"
                      onClick={generateVariantCombinations}
                      className="px-3 py-1.5 bg-emerald-50 text-emerald-700 hover:bg-emerald-100 text-[10px] font-extrabold rounded-lg border border-emerald-205 flex items-center gap-1 transition cursor-pointer"
                    >
                      <RefreshCw className="w-3.5 h-3.5 animate-spin" /> Generate Kombinasi
                    </button>
                  </div>

                  <p className="text-[11px] text-slate-500 leading-relaxed">
                    Centang Atribut spesifikasi variasi dari sheet <code>attributes</code> berikut, lalu centang value yang diinginkan di bawahnya untuk dikombinasikan.
                  </p>

                  {/* Attribute list picker */}
                  <div className="flex flex-wrap gap-2 mb-2">
                    {attributes.map(attr => {
                      const isPicked = selectedAttributesForProduct.includes(attr.AttributeID);
                      return (
                        <button
                          key={attr.AttributeID}
                          type="button"
                          onClick={() => toggleAttrSelectionForProduct(attr.AttributeID)}
                          className={`px-3 py-1.5 rounded-lg border text-xs font-bold flex items-center gap-1 transition cursor-pointer ${
                            isPicked
                              ? 'bg-slate-900 border-slate-900 text-white'
                              : 'bg-white border-slate-200 text-slate-600 hover:border-slate-350'
                          }`}
                        >
                          <CircleDot className="w-3 h-3" />
                          {attr.Name}
                        </button>
                      );
                    })}
                  </div>

                  {/* Values Checklist per Attribute */}
                  {selectedAttributesForProduct.map(attrID => {
                    const attr = attributes.find(a => a.AttributeID === attrID);
                    const values = attributeValues.filter(v => v.AttributeID === attrID);
                    const pickedValues = productAttrValuesSelected[attrID] || [];

                    return (
                      <div key={attrID} className="p-3 bg-slate-50 border border-slate-200 rounded-xl space-y-2">
                        <span className="text-[10px] font-bold uppercase tracking-wide text-slate-500">Nilai Atribut: {attr?.Name}</span>
                        <div className="flex flex-wrap gap-2">
                          {values.map(val => {
                            const isChosen = pickedValues.includes(val.ValueName);
                            return (
                              <button
                                key={val.ValueID}
                                type="button"
                                onClick={() => toggleValChoiceForProduct(attrID, val.ValueName)}
                                className={`px-2.5 py-1 rounded-md text-[11px] font-semibold flex items-center gap-1 border transition cursor-pointer ${
                                  isChosen
                                    ? 'bg-indigo-50 border-indigo-200 text-indigo-700'
                                    : 'bg-white border-slate-200 text-slate-500 hover:border-slate-300'
                                }`}
                              >
                                {isChosen ? <Check className="w-3 h-3" /> : <div className="w-3 h-3 bg-slate-50" />}
                                {val.ValueName}
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    );
                  })}

                  {/* Display Variants compiled Result Array */}
                  {compiledVariants.length > 0 && (
                    <div className="border border-slate-200 rounded-xl overflow-hidden shadow-3xs">
                      <div className="bg-slate-900 p-2.5 text-white flex justify-between items-center text-[10px] font-semibold tracking-wider uppercase">
                        <span>Hasil Kompilasi Varian Kombinasi</span>
                        <span className="px-1.5 py-0.2 rounded bg-emerald-500 text-slate-900 font-bold">{compiledVariants.length} SKU</span>
                      </div>
                      <div className="overflow-x-auto divide-y divide-slate-100 max-h-56 scrollbar-thin">
                        <table className="w-full text-left text-xs bg-white">
                          <thead>
                            <tr className="bg-slate-50 text-[10px] font-bold uppercase text-slate-400 border-b border-slate-105">
                              <th className="p-2">Kombinasi</th>
                              <th className="p-2">SKU</th>
                              <th className="p-2 w-24">Harga (Rp)</th>
                              <th className="p-2 w-16">Stok</th>
                              <th className="p-2 text-right">Aksi</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-slate-100">
                            {compiledVariants.map((v, i) => (
                              <tr key={v.SKU || i} className="hover:bg-slate-50/50">
                                <td className="p-2 font-bold text-slate-900 text-[11px]">{v.VariantCombination}</td>
                                <td className="p-2 font-mono text-[10px] text-indigo-700 font-bold">{v.SKU}</td>
                                <td className="p-2">
                                  <input
                                    type="number"
                                    value={v.Price}
                                    onChange={(e) => {
                                      const copy = [...compiledVariants];
                                      copy[i].Price = Number(e.target.value) || 0;
                                      setCompiledVariants(copy);
                                    }}
                                    className="w-full p-1 border border-slate-200 rounded font-semibold text-[11px]"
                                  />
                                </td>
                                <td className="p-2">
                                  <input
                                    type="number"
                                    value={v.Stock}
                                    onChange={(e) => {
                                      const copy = [...compiledVariants];
                                      copy[i].Stock = Number(e.target.value) || 0;
                                      setCompiledVariants(copy);
                                    }}
                                    className="w-full p-1 border border-slate-200 rounded font-semibold text-[11px]"
                                  />
                                </td>
                                <td className="p-2 text-right">
                                  <button
                                    type="button"
                                    onClick={() => setCompiledVariants(compiledVariants.filter((_, idx) => idx !== i))}
                                    className="p-1 hover:bg-rose-50 text-rose-500 rounded cursor-pointer"
                                  >
                                    <Trash2 className="w-3.5 h-3.5" />
                                  </button>
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    </div>
                  )}

                </div>

              </div>

              {/* Footer */}
              <div className="p-6 border-t border-slate-200 bg-slate-50/70 flex gap-3">
                <button
                  type="button"
                  onClick={() => setIsProductModalOpen(false)}
                  className="flex-1 py-3 px-4 bg-white border border-slate-230 text-slate-650 hover:bg-slate-50 hover:text-slate-800 text-xs font-bold rounded-xl transition cursor-pointer"
                >
                  Batalkan
                </button>
                <button
                  type="button"
                  onClick={handleSaveProduct}
                  className="flex-1 py-3 px-4 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold rounded-xl transition cursor-pointer shadow-xs"
                >
                  Simpan Ke Spreadsheet
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* TAB 2: CATEGORIES & SUBCATEGORIES MANAGEMENT */}
      {activeSubTab === 'categories' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 animate-fadeIn">
          {/* Main List Column */}
          <div className="lg:col-span-8 space-y-6">
            <div className="bg-white border border-slate-205 rounded-2xl p-5 shadow-xs text-slate-800">
              <h3 className="text-slate-900 font-bold flex items-center gap-2 mb-4 text-sm md:text-base">
                <FolderTree className="text-indigo-600 w-4.5 h-4.5" /> Hirarki Hubungan Kategori & Subkategori
              </h3>
              <p className="text-xs text-slate-500 mb-6 leading-relaxed">
                Struktur berlabel berikut memetakan daftar <code>categories</code> dan <code>subcategories</code>. Setiap kategori mewarisi anak subkategori miliknya dengan pengurutan numerik (DisplayOrder).
              </p>

              <div className="space-y-4">
                {categories.map((cat) => {
                  const subs = subcategories.filter(s => s.CategoryID === cat.CategoryID);

                  return (
                    <div key={cat.CategoryID} className="border border-slate-200 bg-white rounded-xl p-4 space-y-3 shadow-3xs relative overflow-hidden group">
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                        <div className="flex items-center gap-3">
                          <div className="w-11 h-11 rounded-lg bg-slate-100 overflow-hidden shrink-0 border border-slate-150">
                            <img referrerPolicy="no-referrer" src={cat.ImageURL} alt={cat.Name} className="w-full h-full object-cover" />
                          </div>
                          <div>
                            <div className="flex items-center gap-1.5">
                              <h4 className="text-slate-900 font-extrabold text-xs md:text-sm">{cat.Name}</h4>
                              <span className="text-[9px] font-mono font-bold bg-slate-100 text-slate-500 px-1 rounded border border-slate-150">{cat.CategoryID}</span>
                            </div>
                            <p className="text-[11px] text-indigo-700 font-bold tracking-tight mt-0.5">Slug SEO: /{cat.Slug}</p>
                          </div>
                        </div>

                        {/* Order & Delete */}
                        <div className="flex items-center gap-3">
                          <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider bg-slate-50 border border-slate-200 px-2 py-1 rounded">Display: #{cat.DisplayOrder}</span>
                          <button
                            onClick={() => handleTriggerDeleteCategory(cat.CategoryID)}
                            className="p-1 px-1.5 rounded-lg bg-rose-50 hover:bg-rose-100 hover:text-rose-800 transition text-rose-600 border border-rose-100 cursor-pointer shadow-3xs"
                            title="Hapus Kategori Cascading"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>

                      {/* Subs mapping */}
                      <div className="pl-6 border-l-2 border-slate-105 space-y-2 pt-1">
                        <span className="text-[9px] font-bold uppercase tracking-widest text-slate-400">Subkategori Terkait:</span>
                        
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                          {subs.map(sub => (
                            <div key={sub.SubcategoryID} className="p-2.5 bg-slate-50 border border-slate-200 rounded-lg flex items-center justify-between gap-2">
                              <div className="min-w-0">
                                <h5 className="text-[11px] font-bold text-slate-800 truncate">{sub.Name}</h5>
                                <p className="text-[9px] font-mono text-slate-455 mt-0.5">/{sub.Slug} • {sub.SubcategoryID}</p>
                              </div>
                              <div className="flex items-center gap-1.5 shrink-0">
                                <span className="text-[9px] font-mono text-slate-400">#{sub.DisplayOrder}</span>
                                <button
                                  type="button"
                                  onClick={() => handleTriggerDeleteSubcategory(sub.SubcategoryID)}
                                  className="p-1 text-slate-400 hover:text-rose-600 transition hover:bg-white rounded cursor-pointer"
                                >
                                  <X className="w-3.5 h-3.5" />
                                </button>
                              </div>
                            </div>
                          ))}

                          {subs.length === 0 && (
                            <p className="text-[10px] text-slate-400 font-normal leading-normal italic py-1 col-span-full">Belum ada anak subkategori terkait.</p>
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Form Actions Column */}
          <div className="lg:col-span-4 space-y-6">
            
            {/* Form Category */}
            <div className="bg-white border border-slate-205 rounded-2xl p-5 shadow-xs text-slate-800">
              <h3 className="text-slate-900 font-bold flex items-center gap-1.5 mb-3 text-xs uppercase tracking-wider">
                <Plus className="text-indigo-600 w-4.5 h-4.5" /> Tambah Kategori
              </h3>
              
              <form onSubmit={handleAddCategory} className="space-y-3.5">
                <div className="space-y-1">
                  <label className="block text-[10px] font-bold text-slate-400 uppercase">Nama Kategori</label>
                  <input
                    type="text"
                    required
                    value={newCatName}
                    onChange={(e) => setNewCatName(e.target.value)}
                    placeholder="Contoh: Fashion Muslim"
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-xs font-semibold focus:outline-none w-full"
                  />
                </div>

                <div className="space-y-1">
                  <label className="block text-[10px] font-bold text-slate-400 uppercase">Gambar URL Cover</label>
                  <input
                    type="url"
                    value={newCatImg}
                    onChange={(e) => setNewCatImg(e.target.value)}
                    placeholder="https://images.unsplash.com/..."
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-xs font-semibold focus:outline-none w-full"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <label className="block text-[10px] font-bold text-slate-400 uppercase">Urutan Tampil (Display)</label>
                    <input
                      type="number"
                      required
                      value={newCatOrder}
                      onChange={(e) => setNewCatOrder(Number(e.target.value) || 1)}
                      className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-xs font-semibold focus:outline-none w-full"
                    />
                  </div>
                </div>

                <div className="space-y-1">
                  <label className="block text-[10px] font-bold text-slate-400 uppercase">Keterangan Singkat</label>
                  <textarea
                    value={newCatDesc}
                    onChange={(e) => setNewCatDesc(e.target.value)}
                    placeholder="Deskripsi..."
                    rows={2}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-xs font-semibold focus:outline-none w-full"
                  />
                </div>

                <button
                  type="submit"
                  className="w-full py-2.5 bg-indigo-600 hover:bg-indigo-700 transition text-white font-bold rounded-xl text-xs flex items-center justify-center gap-1 shadow-3xs cursor-pointer"
                >
                  <Plus className="w-4 h-4" /> Simpan Kategori
                </button>
              </form>
            </div>

            {/* Form Subcategory */}
            <div className="bg-white border border-slate-205 rounded-2xl p-5 shadow-xs text-slate-800">
              <h3 className="text-slate-900 font-bold flex items-center gap-1.5 mb-3 text-xs uppercase tracking-wider">
                <Layers className="text-indigo-600 w-4.5 h-4.5" /> Tambah Subkategori
              </h3>

              <form onSubmit={handleAddSubcategory} className="space-y-3.5">
                <div className="space-y-1">
                  <label className="block text-[10px] font-bold text-slate-400 uppercase">Kategori Induk</label>
                  <select
                    required
                    value={newSubcatCatID}
                    onChange={(e) => setNewSubcatCatID(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-xs font-bold text-slate-700 outline-none cursor-pointer"
                  >
                    <option value="">Pilih Kategori Induk</option>
                    {categories.map(c => (
                      <option key={c.CategoryID} value={c.CategoryID}>{c.Name}</option>
                    ))}
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="block text-[10px] font-bold text-slate-400 uppercase">Nama Subkategori</label>
                  <input
                    type="text"
                    required
                    value={newSubcatName}
                    onChange={(e) => setNewSubcatName(e.target.value)}
                    placeholder="Contoh: Dress, Hijab, Sneaker"
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-xs font-semibold focus:outline-none w-full"
                  />
                </div>

                <div className="space-y-1">
                  <label className="block text-[10px] font-bold text-slate-400 uppercase">Urutan Tampil (Display)</label>
                  <input
                    type="number"
                    required
                    value={newSubcatOrder}
                    onChange={(e) => setNewSubcatOrder(Number(e.target.value) || 1)}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-xs font-semibold focus:outline-none w-full"
                  />
                </div>

                <button
                  type="submit"
                  className="w-full py-2.5 bg-slate-900 hover:bg-slate-800 transition text-white font-bold rounded-xl text-xs flex items-center justify-center gap-1 shadow-3xs cursor-pointer"
                >
                  <Plus className="w-4 h-4" /> Simpan Subkategori
                </button>
              </form>
            </div>

          </div>
        </div>
      )}

      {/* TAB 3: DYNAMIC PRODUCT SPECIFICATIONS (ATTRIBUTES) */}
      {activeSubTab === 'attributes' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 animate-fadeIn">
          {/* Attributes List */}
          <div className="lg:col-span-8">
            <div className="bg-white border border-slate-205 rounded-2xl p-5 shadow-xs text-slate-800">
              <h3 className="text-slate-900 font-bold flex items-center gap-1.5 text-sm md:text-base mb-4">
                <SlidersHorizontal className="text-indigo-600 w-4.5 h-4.5" /> Konfigurasi Atribut & Opsi Varian
              </h3>
              <p className="text-xs text-slate-500 mb-6 leading-relaxed font-normal">
                Buatlah parameter dimensi spesifikasi yang bervariasi per produk (contoh: <code>Warna</code>, <code>Ukuran</code>, atau <code>Bahan</code>) kemudian tambahkan pilihan valuenya masing-masing.
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {attributes.map(attr => {
                  const values = attributeValues.filter(val => val.AttributeID === attr.AttributeID);
                  
                  return (
                    <div 
                      key={attr.AttributeID} 
                      onClick={() => setSelectedAttrID(attr.AttributeID)}
                      className={`p-4 border rounded-xl cursor-pointer transition flex flex-col justify-between h-40 ${
                        selectedAttrID === attr.AttributeID
                          ? 'border-indigo-500 bg-indigo-50/20 shadow-xs'
                          : 'border-slate-200 hover:border-slate-350 bg-white'
                      }`}
                    >
                      <div className="space-y-1.5">
                        <div className="flex items-center justify-between">
                          <h4 className="text-xs font-bold text-slate-950 flex items-center gap-1">
                            <CircleDot className="w-3.5 h-3.5 text-indigo-600" /> {attr.Name}
                          </h4>
                          <span className="text-[8.5px] font-mono bg-slate-100 text-slate-400 px-1 rounded">{attr.AttributeID}</span>
                        </div>

                        {/* Values badge */}
                        <div className="flex flex-wrap gap-1.5 mt-2">
                          {values.map(v => (
                            <span 
                              key={v.ValueID} 
                              className="inline-flex items-center gap-0.5 px-2 py-0.5 bg-white border border-slate-200 rounded text-[9.5px] text-slate-700 font-semibold"
                            >
                              {v.ValueName}
                              <button
                                type="button"
                                onClick={(e) => { e.stopPropagation(); handleTriggerDeleteAttrValue(v.ValueID); }}
                                className="hover:text-rose-600 ml-1 font-extrabold text-slate-400"
                              >
                                ×
                              </button>
                            </span>
                          ))}
                        </div>
                      </div>

                      <div className="flex items-center justify-between pt-3 border-t border-slate-200/50 mt-2 text-[10px]">
                        <span className="text-slate-400 font-bold">{values.length} opsi pilihan</span>
                        <button
                          type="button"
                          onClick={(e) => { e.stopPropagation(); handleTriggerDeleteAttribute(attr.AttributeID); }}
                          className="text-slate-400 hover:text-rose-600 flex items-center gap-0.5 font-bold cursor-pointer"
                        >
                          <Trash2 className="w-3 h-3" /> Hapus Atribut
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Form Actions (Create Attributes & Value options) */}
          <div className="lg:col-span-4 space-y-6">
            
            {/* Create Attribute */}
            <div className="bg-white border border-slate-205 rounded-2xl p-5 shadow-xs text-slate-800">
              <h3 className="text-slate-900 font-bold flex items-center gap-1.5 mb-3 text-xs uppercase tracking-wider">
                <Plus className="text-indigo-600 w-4.5 h-4.5" /> Bagian 1: Daftarkan Atribut Baru
              </h3>
              <form onSubmit={handleAddAttribute} className="space-y-3">
                <div className="space-y-1">
                  <label className="block text-[10px] font-bold text-slate-400 uppercase">Nama Atribut</label>
                  <input
                    type="text"
                    required
                    value={newAttrName}
                    onChange={(e) => setNewAttrName(e.target.value)}
                    placeholder="Contoh: Ukuran, Warna, Kain"
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-xs font-semibold focus:outline-none w-full"
                  />
                </div>
                <button
                  type="submit"
                  className="w-full py-2 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-xl text-xs flex items-center justify-center gap-1 cursor-pointer"
                >
                  <Plus className="w-4 h-4" /> Simpan Atribut
                </button>
              </form>
            </div>

            {/* Create Value Option attached to Attribute */}
            <div className="bg-white border border-slate-205 rounded-2xl p-5 shadow-xs text-slate-800">
              <h3 className="text-slate-900 font-bold flex items-center gap-1.5 mb-3 text-xs uppercase tracking-wider">
                <CircleDot className="text-indigo-600 w-4.5 h-4.5" /> Bagian 2: Daftarkan Nilai Atribut
              </h3>
              <form onSubmit={handleAddAttrValue} className="space-y-3.5">
                <div className="space-y-1">
                  <label className="block text-[10px] font-bold text-slate-400 uppercase font-sans">Pilih Atribut Target</label>
                  <select
                    required
                    value={selectedAttrID}
                    onChange={(e) => setSelectedAttrID(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-xs font-bold text-slate-700 outline-none cursor-pointer"
                  >
                    <option value="">-- PILIH ATRIBUT --</option>
                    {attributes.map(a => (
                      <option key={a.AttributeID} value={a.AttributeID}>{a.Name}</option>
                    ))}
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="block text-[10px] font-bold text-slate-400 uppercase font-sans">Isi Nilai Value yang ditarjih</label>
                  <input
                    type="text"
                    required
                    value={newValName}
                    placeholder="Contoh: XXL, Putih Gading, Wol"
                    disabled={!selectedAttrID}
                    onChange={(e) => setNewValName(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-xs font-semibold focus:outline-none w-full disabled:bg-slate-100"
                  />
                </div>

                <button
                  type="submit"
                  disabled={!selectedAttrID}
                  className="w-full py-2.5 bg-slate-900 hover:bg-slate-800 text-white font-bold rounded-xl text-xs flex items-center justify-center gap-1 cursor-pointer disabled:bg-slate-200"
                >
                  <Plus className="w-4 h-4" /> Simpan Nilai Atribut
                </button>
              </form>
            </div>

          </div>
        </div>
      )}

      {/* TAB 4: CENTRAL MEDIA MANAGER (PREVIEW, URL LISTS) */}
      {activeSubTab === 'media' && (
        <div className="space-y-6 animate-fadeIn">
          <div className="bg-white border border-slate-205 rounded-2xl p-6 shadow-xs text-slate-800">
            <h3 className="text-slate-900 font-bold flex items-center gap-2 mb-3 text-sm md:text-base">
              <ImageIcon className="text-indigo-600 w-4.5 h-4.5" /> Media Manager (Penyedia Galeri Gambar Toko)
            </h3>
            <p className="text-xs text-slate-500 mb-6 leading-relaxed">
              Karena backend menggunakan Google Spreadsheet tanpa database blob biner yang besar, Anda dapat mengunggah gambar produk di server hosting mana pun (misalnya Imgur, Postimages, Hosting Anda) lalu menyalin alamat URL file aslinya ke dalam kolom form input gambar produk di CMS ini.
            </p>

            {/* Custom URL addition simulator */}
            <div className="mb-6 p-5 bg-indigo-50/40 rounded-2xl border border-indigo-100">
              <span className="text-xs font-bold text-slate-700 block mb-2 font-sans flex items-center gap-1.5">
                <ImagePlus className="w-4 h-4 text-indigo-600" />
                <span>Tambah Media Gambar Baru (Alamat URL):</span>
              </span>
              <form onSubmit={handleAddNewMedia} className="grid grid-cols-1 md:grid-cols-12 gap-3">
                <div className="md:col-span-10">
                  <input
                    type="url"
                    required
                    value={customMediaURL}
                    onChange={(e) => setCustomMediaURL(e.target.value)}
                    placeholder="https://images.unsplash.com/photo-example-link-url"
                    className="w-full px-3.5 py-2.5 bg-white border border-slate-200 rounded-xl text-xs font-mono font-medium focus:outline-none focus:ring-1 focus:ring-indigo-500 text-slate-700"
                  />
                </div>
                <div className="md:col-span-2">
                  <button
                    type="submit"
                    className="w-full py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold rounded-xl transition cursor-pointer shadow-3xs flex items-center justify-center gap-1"
                  >
                    <Plus className="w-4 h-4" />
                    <span>Tambah Media</span>
                  </button>
                </div>
              </form>
            </div>

            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4 pb-3 border-b border-slate-100">
              <span className="text-[10px] font-bold uppercase tracking-widest text-slate-400">Klik gambar untuk menyalin URL secara instan atau gunakan tombol aksi:</span>
              
              {/* layout switcher toggle pill */}
              <div className="inline-flex border border-slate-300 rounded-full overflow-hidden bg-white shadow-3xs p-[2px]">
                <button
                  type="button"
                  onClick={() => setMediaLayout('list')}
                  className={`px-3 py-1 flex items-center justify-center gap-1.5 transition-all duration-150 cursor-pointer rounded-full text-xs ${
                    mediaLayout === 'list' 
                      ? 'bg-[#e0f2fe] text-sky-900 font-bold' 
                      : 'hover:bg-slate-50 font-semibold text-slate-600'
                  }`}
                  style={{ minWidth: '60px', height: '28px' }}
                >
                  {mediaLayout === 'list' && <Check className="w-3 text-sky-850" style={{ transform: 'scale(0.8)' }} />}
                  <List className="w-3.5 h-3.5 text-slate-800" />
                </button>
                <div className="w-[1px] bg-slate-200 h-6"></div>
                <button
                  type="button"
                  onClick={() => setMediaLayout('grid')}
                  className={`px-3 py-1 flex items-center justify-center gap-1.5 transition-all duration-150 cursor-pointer rounded-full text-xs ${
                    mediaLayout === 'grid' 
                      ? 'bg-[#e0f2fe] text-sky-900 font-bold' 
                      : 'hover:bg-slate-50 font-semibold text-slate-600'
                  }`}
                  style={{ minWidth: '60px', height: '28px' }}
                >
                  {mediaLayout === 'grid' && <Check className="w-3 text-sky-850" style={{ transform: 'scale(0.8)' }} />}
                  <LayoutGrid className="w-3.5 h-3.5 text-slate-800" />
                </button>
              </div>
            </div>

            {/* Photos pool layout - Grid */}
            {mediaLayout === 'grid' ? (
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                {mediaList.map((url, i) => (
                  <div 
                    key={i} 
                    className="border border-slate-200 bg-slate-50 rounded-xl overflow-hidden hover:border-indigo-500 transition hover:shadow-md h-56 flex flex-col justify-between"
                  >
                    <div className="w-full h-28 overflow-hidden bg-slate-100 relative group cursor-pointer" onClick={() => setSelectedViewMedia(url)}>
                      <img referrerPolicy="no-referrer" src={url} alt={`Gallery item ${i}`} className="w-full h-full object-cover group-hover:scale-105 transition duration-300" />
                      <div className="absolute inset-0 bg-black/20 opacity-0 group-hover:opacity-100 transition flex items-center justify-center">
                        <Eye className="w-5 h-5 text-white" />
                      </div>
                    </div>
                    
                    <div className="p-2 py-2 flex flex-col gap-1.5 bg-white">
                      <span className="font-semibold text-slate-500 font-mono text-[9px] truncate">{url}</span>
                      
                      {/* Copy URL action button */}
                      <button
                        onClick={() => {
                          navigator.clipboard.writeText(url);
                          triggerToast(`Tautan gambar ke-${i+1} berhasil copied ke clipboard!`);
                        }}
                        className="w-full flex items-center justify-center gap-1 px-2 py-1 bg-indigo-50 hover:bg-slate-100 border border-slate-200 hover:border-indigo-300 rounded-lg text-[10px] font-bold text-indigo-700 cursor-pointer transition"
                        title="Copy URL"
                      >
                        <Copy className="w-3 text-indigo-650" />
                        <span>Copy URL</span>
                      </button>

                      {/* Small action icons row (Lihat, Ubah, Hapus) */}
                      <div className="grid grid-cols-3 gap-1 mt-0.5">
                        <button
                          onClick={() => setSelectedViewMedia(url)}
                          className="py-1 bg-slate-100 hover:bg-slate-250 text-slate-700 text-[10px] font-bold rounded flex items-center justify-center gap-0.5 cursor-pointer transition border border-slate-200"
                          title="Lihat"
                        >
                          <Eye className="w-3 text-slate-500" />
                          <span>Lihat</span>
                        </button>
                        <button
                          onClick={() => {
                            setEditingMediaIndex(i);
                            setEditingMediaURL(url);
                          }}
                          className="py-1 bg-indigo-50 hover:bg-indigo-100 text-indigo-705 text-[10px] font-bold rounded flex items-center justify-center gap-0.5 cursor-pointer transition border border-indigo-100"
                          title="Ubah"
                        >
                          <Edit className="w-3 text-indigo-600" />
                          <span>Ubah</span>
                        </button>
                        <button
                          onClick={() => handleTriggerDeleteMedia(i)}
                          className="py-1 bg-rose-50 hover:bg-rose-100 text-rose-600 text-[10px] font-bold rounded flex items-center justify-center gap-0.5 cursor-pointer transition border border-rose-100"
                          title="Hapus"
                        >
                          <Trash2 className="w-3 text-rose-650" />
                          <span>Hapus</span>
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              /* Photos pool layout - List (Table style) */
              <div className="border border-slate-205 rounded-2xl bg-white overflow-hidden shadow-3xs">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-slate-205 bg-slate-50/75 text-slate-500 text-[10px] uppercase font-bold tracking-wider">
                      <th className="p-3 text-center w-12">No</th>
                      <th className="p-3">Pratinjau Foto</th>
                      <th className="p-3">Asal Tautan Alamat URL Gambar</th>
                      <th className="p-3 text-right w-84">Aksi</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {mediaList.map((url, i) => {
                      const rowNo = String(i + 1).padStart(2, '0');
                      return (
                        <tr key={i} className="hover:bg-slate-50/40 text-xs text-slate-700 transition">
                          <td className="p-3 text-center font-mono font-bold text-slate-400 text-[10px]">
                            {rowNo}
                          </td>
                          <td className="p-3">
                            <div className="w-12 h-12 rounded-lg bg-slate-100 border border-slate-200 overflow-hidden relative">
                              <img referrerPolicy="no-referrer" src={url} alt={`Gallery item ${i}`} className="w-full h-full object-cover" />
                            </div>
                          </td>
                          <td className="p-3 font-mono text-[11px] text-slate-600 break-all select-all">
                            {url}
                          </td>
                          <td className="p-3 text-right">
                            <div className="inline-flex gap-1.5">
                              {/* Copy URL */}
                              <button
                                onClick={() => {
                                  navigator.clipboard.writeText(url);
                                  triggerToast(`Tautan gambar ke-${i+1} berhasil dicode-copied ke clipboard!`);
                                }}
                                className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-indigo-50 hover:bg-indigo-120 text-indigo-700 font-bold rounded-lg transition text-[11px] cursor-pointer border border-indigo-100"
                                title="Salin Alamat Tautan"
                              >
                                <Copy className="w-3.5 h-3.5 text-indigo-650" />
                                <span>Copy URL</span>
                              </button>
                              
                              {/* Lihat */}
                              <button
                                onClick={() => setSelectedViewMedia(url)}
                                className="inline-flex items-center gap-1 px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg transition text-[11px] font-bold cursor-pointer"
                                title="Lihat Detail Profil & Gambar"
                              >
                                <Eye className="w-3.5 h-3.5 text-slate-505" />
                                <span>Lihat</span>
                              </button>

                              {/* Ubah */}
                              <button
                                onClick={() => {
                                  setEditingMediaIndex(i);
                                  setEditingMediaURL(url);
                                }}
                                className="inline-flex items-center gap-1 px-3 py-1.5 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 font-medium rounded-lg transition text-[11px] font-bold cursor-pointer border border-indigo-100"
                                title="Ubah"
                              >
                                <Edit className="w-3.5 h-3.5 text-indigo-600" />
                                <span>Ubah</span>
                              </button>

                              {/* Hapus */}
                              <button
                                onClick={() => handleTriggerDeleteMedia(i)}
                                className="inline-flex items-center gap-1 px-3 py-1.5 bg-rose-50 hover:bg-rose-100 text-rose-600 font-medium rounded-lg transition text-[11px] font-bold cursor-pointer border border-rose-100"
                                title="Hapus"
                              >
                                <Trash2 className="w-3.5 h-3.5 text-rose-650" />
                                <span>Hapus</span>
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      )}

      {/* SEE PRODUCT DETAILS POPUP MODAL */}
      <AnimatePresence>
        {selectedViewProduct && (
          <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="bg-white w-full max-w-2xl rounded-2xl shadow-2xl border border-slate-200 overflow-hidden text-slate-800"
            >
              {/* Header */}
              <div className="p-4 bg-slate-50 border-b border-slate-200 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <ShoppingBag className="text-indigo-600 w-5 h-5" />
                  <div>
                    <h4 className="text-slate-905 font-bold text-sm">Informasi Detail Produk</h4>
                    <p className="text-[10px] font-mono text-slate-400 mt-0.5">{selectedViewProduct.ProductID}</p>
                  </div>
                </div>
                <button
                  onClick={() => setSelectedViewProduct(null)}
                  className="p-1.5 rounded-lg hover:bg-slate-200 text-slate-450 cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {/* Body */}
              <div className="p-6 space-y-5 max-h-[75vh] overflow-y-auto text-xs">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {/* Gallery */}
                  <div>
                    <span className="block text-[10px] font-bold text-slate-450 uppercase tracking-wider mb-2">GALERI PRODUK</span>
                    <div className="grid grid-cols-3 gap-2">
                      {productImages
                        .filter(img => img.ProductID === selectedViewProduct.ProductID)
                        .map(img => (
                          <div key={img.ImageID} className="aspect-square rounded-lg bg-slate-50 border border-slate-150 overflow-hidden relative">
                            <img referrerPolicy="no-referrer" src={img.ImageURL} alt="Gallery" className="w-full h-full object-cover" />
                          </div>
                        ))}
                      {productImages.filter(img => img.ProductID === selectedViewProduct.ProductID).length === 0 && (
                        <div className="col-span-full py-8 text-center text-slate-400 bg-slate-50 rounded-lg border border-dashed border-slate-200">
                          Tidak terdapat gambar galeri.
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Core fields */}
                  <div className="space-y-3">
                    <div>
                      <span className="text-slate-400 font-bold block text-[10px] uppercase tracking-wider">NAMA PRODUK</span>
                      <p className="font-bold text-slate-900 text-sm">{selectedViewProduct.Name}</p>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <span className="text-slate-400 font-bold block text-[10px] uppercase tracking-wider">KATEGORI</span>
                        <span className="px-1.5 py-0.5 rounded bg-indigo-50 border border-indigo-250 text-[9px] text-indigo-700 font-bold uppercase mt-1 inline-block">
                          {categories.find(c => c.CategoryID === selectedViewProduct.CategoryID)?.Name || '-'}
                        </span>
                      </div>
                      <div>
                        <span className="text-slate-400 font-bold block text-[10px] uppercase tracking-wider">BERAT</span>
                        <p className="font-bold text-slate-800 mt-1">{selectedViewProduct.Weight} Grams</p>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <span className="text-slate-400 font-bold block text-[10px] uppercase tracking-wider">SLUG SEO</span>
                        <p className="font-mono text-[10px] text-slate-600 truncate mt-1">{selectedViewProduct.Slug}</p>
                      </div>
                      <div>
                        <span className="text-slate-400 font-bold block text-[10px] uppercase tracking-wider">STATUS DISPLAY</span>
                        <span className={`px-1.5 py-0.2 md:py-0.5 rounded text-[9px] font-bold inline-block border mt-1 ${
                          selectedViewProduct.Status === 'published' 
                            ? 'bg-emerald-50 border-emerald-200 text-emerald-700' 
                            : 'bg-slate-50 border-slate-200 text-slate-500'
                        }`}>
                          {selectedViewProduct.Status.toUpperCase()}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Deskripsi */}
                <div>
                  <span className="text-slate-400 font-bold block text-[10px] uppercase tracking-wider mb-1">DESKRIPSI LENGKAP</span>
                  <p className="bg-slate-50 p-3 rounded-lg border border-slate-150 text-slate-600 leading-relaxed font-semibold whitespace-pre-line">
                    {selectedViewProduct.Description || 'Tidak ada deskripsi produk.'}
                  </p>
                </div>

                {/* Varian Kombinasi subtable */}
                <div>
                  <span className="text-slate-400 font-bold block text-[10px] uppercase tracking-wider mb-2">KOMBINASI VARIAN & SKU</span>
                  <div className="border border-slate-200 rounded-lg overflow-hidden">
                    <table className="w-full text-left text-xs border-collapse">
                      <thead>
                        <tr className="bg-slate-100 text-slate-500 text-[10px] font-bold border-b border-slate-200">
                          <th className="p-2">SKU</th>
                          <th className="p-2">Varian</th>
                          <th className="p-2 animate-pulse text-indigo-650">Stok</th>
                          <th className="p-2">Berat</th>
                          <th className="p-2 text-right">Harga Satuan</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-150">
                        {productVariants
                          .filter(v => v.ProductID === selectedViewProduct.ProductID)
                          .map(v => (
                            <tr key={v.SKU} className="hover:bg-slate-50 font-semibold text-slate-705">
                              <td className="p-2 font-mono font-bold text-slate-400 text-[10px]">{v.SKU}</td>
                              <td className="p-2 text-slate-900 font-bold">{v.VariantCombination}</td>
                              <td className="p-2 font-bold text-slate-700">{v.Stock} pcs</td>
                              <td className="p-2 text-slate-450">{v.Weight}g</td>
                              <td className="p-2 text-right font-mono font-bold text-indigo-600">Rp{v.Price.toLocaleString('id-ID')}</td>
                            </tr>
                          ))}
                        {productVariants.filter(v => v.ProductID === selectedViewProduct.ProductID).length === 0 && (
                          <tr>
                            <td colSpan={5} className="p-4 text-center text-slate-400 italic">
                              Tidak ada kombinasi varian terdaftar pada produk ini.
                            </td>
                          </tr>
                        )}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>

              {/* Action buttons */}
              <div className="p-4 bg-slate-50 border-t border-slate-200 flex justify-end gap-2">
                <button
                  onClick={() => { setSelectedViewProduct(null); handleEditProductClick(selectedViewProduct); }}
                  className="px-4 py-2 bg-indigo-600 text-white hover:bg-indigo-700 text-xs font-bold rounded-lg cursor-pointer transition flex items-center gap-1.5"
                >
                  <Edit className="w-3.5 h-3.5" />
                  <span>Ubah Data Produk</span>
                </button>
                <button
                  onClick={() => setSelectedViewProduct(null)}
                  className="px-4 py-2 bg-slate-200 hover:bg-slate-350 text-slate-700 text-xs font-bold rounded-lg cursor-pointer transition"
                >
                  Kembali
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* MEDIA PREVIEW MODAL */}
      <AnimatePresence>
        {selectedViewMedia && (
          <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="bg-white w-full max-w-lg rounded-2xl shadow-2xl border border-slate-200 overflow-hidden text-slate-800"
            >
              {/* Header */}
              <div className="p-4 bg-slate-50 border-b border-slate-200 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <ImageIcon className="text-indigo-600 w-4.5 h-4.5" />
                  <div>
                    <h4 className="text-slate-900 font-bold text-xs">Pratinjau Gambar Media</h4>
                  </div>
                </div>
                <button
                  onClick={() => setSelectedViewMedia(null)}
                  className="p-1.5 rounded-lg hover:bg-slate-200 text-slate-400 cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {/* Body */}
              <div className="p-6 flex flex-col items-center justify-center space-y-4">
                <div className="w-full h-72 border border-slate-200 rounded-2xl overflow-hidden bg-slate-50 flex items-center justify-center relative">
                  <img referrerPolicy="no-referrer" src={selectedViewMedia} alt="Media Preview" className="w-full h-full object-contain" />
                </div>
                <div className="w-full bg-slate-50 p-3 rounded-lg border border-slate-200">
                  <span className="block text-[9px] text-slate-400 font-bold uppercase tracking-wider mb-1">Tautan URL Gambar</span>
                  <div className="font-mono text-[10px] text-slate-600 select-all break-all">{selectedViewMedia}</div>
                </div>
              </div>

              {/* Footer */}
              <div className="p-4 bg-slate-50 border-t border-slate-200 flex justify-end gap-2">
                <button
                  onClick={() => {
                    navigator.clipboard.writeText(selectedViewMedia);
                    triggerToast("Tautan URL berhasil disalin!");
                  }}
                  className="px-4 py-2 bg-indigo-600 text-white hover:bg-indigo-700 text-xs font-bold rounded-lg cursor-pointer transition flex items-center gap-1.5"
                >
                  <Copy className="w-3.5 h-3.5" />
                  <span>Copy Link</span>
                </button>
                <button
                  onClick={() => setSelectedViewMedia(null)}
                  className="px-4 py-2 bg-slate-200 hover:bg-slate-350 text-slate-705 text-xs font-bold rounded-lg cursor-pointer transition"
                >
                  Kembali
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* MEDIA EDIT MODAL */}
      <AnimatePresence>
        {editingMediaIndex !== null && (
          <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="bg-white w-full max-w-lg rounded-2xl shadow-2xl border border-slate-200 overflow-hidden text-slate-800"
            >
              {/* Header */}
              <div className="p-4 bg-slate-50 border-b border-slate-200 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Edit className="text-indigo-600 w-4.5 h-4.5" />
                  <div>
                    <h4 className="text-slate-900 font-bold text-xs">Ubah URL Gambar Media</h4>
                  </div>
                </div>
                <button
                  onClick={() => {
                    setEditingMediaIndex(null);
                    setEditingMediaURL('');
                  }}
                  className="p-1.5 rounded-lg hover:bg-slate-200 text-slate-400 cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {/* Body */}
              <div className="p-6 space-y-4 text-xs">
                <div>
                  <label className="block text-slate-500 font-bold text-[10px] uppercase tracking-wider mb-1.5">ALAMAT URL GAMBAR MEDIA BARU</label>
                  <input
                    type="url"
                    required
                    value={editingMediaURL}
                    onChange={(e) => setEditingMediaURL(e.target.value)}
                    placeholder="https://images.unsplash.com/photo-example"
                    className="w-full px-3 py-2.5 bg-white border border-slate-200 rounded-xl font-mono text-xs focus:outline-none focus:ring-1 focus:ring-indigo-500 text-slate-705"
                  />
                </div>
                
                {/* Visual Preview */}
                {editingMediaURL.trim().startsWith('http') && (
                  <div className="w-full h-32 border border-slate-200 rounded-xl overflow-hidden bg-slate-50 flex items-center justify-center relative">
                    <img referrerPolicy="no-referrer" src={editingMediaURL} alt="New Preview" className="w-full h-full object-contain" />
                  </div>
                )}
              </div>

              {/* Footer */}
              <div className="p-4 bg-slate-50 border-t border-slate-200 flex justify-end gap-2">
                <button
                  onClick={() => {
                    if (!editingMediaURL.trim()) {
                      triggerToast('Harap isi URL media!');
                      return;
                    }
                    const newList = [...mediaList];
                    newList[editingMediaIndex] = editingMediaURL;
                    setMediaList(newList);
                    setEditingMediaIndex(null);
                    setEditingMediaURL('');
                    triggerToast('Tautan URL media berhasil diperbarui.');
                  }}
                  className="px-4 py-2 bg-indigo-600 text-white hover:bg-indigo-700 text-xs font-bold rounded-lg cursor-pointer transition flex items-center gap-1.5"
                >
                  <Save className="w-3.5 h-3.5" />
                  <span>Simpan Perubahan</span>
                </button>
                <button
                  onClick={() => {
                    setEditingMediaIndex(null);
                    setEditingMediaURL('');
                  }}
                  className="px-4 py-2 bg-slate-200 hover:bg-slate-350 text-slate-705 text-xs font-bold rounded-lg cursor-pointer transition"
                >
                  Batal
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* CONFIRMATION MODAL POPUP */}
      <AnimatePresence>
        {confirmModal.isOpen && (
          <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs z-[100] flex items-center justify-center p-4">
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="bg-white w-full max-w-sm rounded-2xl shadow-xl border border-slate-200 overflow-hidden text-slate-800"
            >
              <div className="p-5 flex flex-col items-center text-center space-y-4">
                <div className="w-12 h-12 bg-amber-50 text-amber-600 border border-amber-200 p-2 rounded-full flex items-center justify-center animate-bounce">
                  <AlertTriangle className="w-6 h-6 animate-pulse" />
                </div>
                <div>
                  <h4 className="text-slate-900 font-bold text-xs md:text-sm">{confirmModal.title}</h4>
                  <p className="text-slate-500 font-semibold text-[11px] leading-relaxed mt-2">
                    {confirmModal.message}
                  </p>
                </div>
              </div>

              <div className="bg-slate-50 p-4 border-t border-slate-200 flex justify-end gap-2">
                <button
                  type="button"
                  disabled={confirmModal.isLoading}
                  onClick={() => setConfirmModal(prev => ({ ...prev, isOpen: false }))}
                  className="px-4 py-2 bg-white hover:bg-slate-100 text-slate-705 border border-slate-250 font-bold text-xs rounded-xl cursor-pointer transition disabled:opacity-50"
                >
                  Batal
                </button>
                <button
                  type="button"
                  disabled={confirmModal.isLoading}
                  onClick={confirmModal.onConfirm}
                  className="px-4 py-2 bg-rose-600 hover:bg-rose-700 text-white font-bold text-xs rounded-xl cursor-pointer transition shadow-2xs flex items-center gap-1.5 disabled:opacity-70"
                >
                  {confirmModal.isLoading ? (
                    <>
                      <div className="w-3.5 h-3.5 rounded-full border-2 border-white/40 border-t-white animate-spin" />
                      <span>Sedang Proses...</span>
                    </>
                  ) : (
                    <span>Ya, Lanjutkan</span>
                  )}
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

    </div>
  );
}
